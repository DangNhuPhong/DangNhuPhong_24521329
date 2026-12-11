import { useEffect, useRef } from 'react'

export default function ReelSeek({ video, title, onSeek }) {
  const slider = useRef(null)
  useEffect(() => {
    const input = slider.current
    const media = video.current
    function sync() {
      const duration = Number.isFinite(media.duration) ? media.duration : 0
      input.max = String(duration)
      input.disabled = duration <= 0
      input.value = String(media.currentTime)
    }
    const events = ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked']
    events.forEach((event) => media.addEventListener(event, sync))
    sync()
    return () => events.forEach((event) => media.removeEventListener(event, sync))
  }, [video])

  return <input ref={slider} className="reel-seek" type="range" min={0} step={0.01} defaultValue={0}
    aria-label={'Vị trí phát · ' + title}
    onChange={(event) => onSeek(event.currentTarget.valueAsNumber)} />
}
