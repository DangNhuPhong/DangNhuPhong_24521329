import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import ReelSeek from './ReelSeek.jsx'
import EndorseButton from './EndorseButton.jsx'
import RecoilTelemetryHud from './RecoilTelemetryHud.jsx'

export default function ReelCard({ reel, active, playing, onToggle, endorsement }) {
  const video = useRef(null)
  const [result, setResult] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    void api('/v2/reels/' + reel._id + '/telemetry', { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ data })
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ error: error.message })
    })
    return () => controller.abort()
  }, [reel._id])
  return <article className="reel-card">
    <video ref={video} src={reel.videoUrl} playsInline muted loop preload="metadata"
      aria-label={reel.title} data-reel-id={reel._id} />
    <div className="reel-caption">
      <h2>{reel.title}</h2>
      <p>{reel.source.note}</p>
      {result?.data && <RecoilTelemetryHud {...result.data} active={active} video={video} />}
      {result?.error && <p className="error">Telemetry: {result.error}</p>}
      <button type="button" onClick={onToggle}>
        {active && playing ? 'Tạm dừng' : 'Phát'} <span className="sr-only">{reel.title}</span>
      </button>
      <ReelSeek video={video} title={reel.title}
        onSeek={(time) => { video.current.currentTime = time }} />
      <EndorseButton reel={reel} {...endorsement} />
    </div>
  </article>
}
