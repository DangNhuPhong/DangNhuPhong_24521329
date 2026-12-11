import { useEffect, useRef, useState } from 'react'
import { useAppDispatch } from '../context/appContexts.js'
import ReelCard from './ReelCard.jsx'

const threshold = 0.65

function switchVideo(active, video, videos) {
  for (const item of videos) if (item !== video) item.pause()
  active.current = video
  if (video) void video.play().catch(() => {})
}

export default function ReelsFeed({ reels, endorsementFor }) {
  const feed = useRef(null)
  const active = useRef(null)
  const dispatch = useAppDispatch()
  const [selected, setSelected] = useState(null)
  const [playing, setPlaying] = useState(false)

   useEffect(() => {
    const root = feed.current
    const videos = [...root.querySelectorAll('video')]
    const ratios = new Map()
    let live = true
    const update = (event) => {
      if (live && event.target === active.current) setPlaying(!event.target.paused)
    }
    const observer = new IntersectionObserver((entries) => {
      if (!live) return
      for (const entry of entries) ratios.set(entry.target, entry.intersectionRatio)
      const video = videos.reduce((best, item) =>
        (ratios.get(item) ?? 0) >= threshold &&
        (!best || ratios.get(item) > ratios.get(best)) ? item : best, null)
      if (video === active.current) return
      const id = video?.dataset.reelId ?? null
      setSelected(id)
      dispatch({ type: 'select', value: id })
      setPlaying(false)
      switchVideo(active, video, videos)
    }, { root, threshold })
    for (const video of videos) {
      observer.observe(video)
      video.addEventListener('play', update)
      video.addEventListener('pause', update)
    }
    return () => {
      live = false
      observer.disconnect()
      active.current = null
      for (const video of videos) {
        video.removeEventListener('play', update)
        video.removeEventListener('pause', update)
        video.pause()
      }
    }
  }, [dispatch])

  function toggle(event) {
    const video = event.currentTarget.closest('article').querySelector('video')
    if (video !== active.current) {
      setSelected(video.dataset.reelId)
      dispatch({ type: 'select', value: video.dataset.reelId })
      setPlaying(false)
      switchVideo(active, video, feed.current.querySelectorAll('video'))
    } else if (video.paused) {
      void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  return <div className="reel-feed" ref={feed} tabIndex={0} aria-label="Video cuộn dọc">
    {reels.map((reel) => <ReelCard key={reel._id} reel={reel}
      active={selected === reel._id} playing={playing} onToggle={toggle} endorsement={endorsementFor(reel)} />)}
  </div>
}
