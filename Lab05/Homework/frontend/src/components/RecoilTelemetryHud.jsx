import { useEffect, useMemo, useState } from 'react'
import { getBadgeState, sampleIndex } from '../lib/telemetry.js'

export default function RecoilTelemetryHud({ video, telemetry, source, baselines, active }) {
  const [index, setIndex] = useState(() => sampleIndex(telemetry, 0))
  const sample = telemetry[index]
  const variance = useMemo(() => {
    const baseline = baselines?.[sample?.zone]
    return sample && Number.isFinite(baseline) ? sample.verticalRecoilDeg - baseline : null
  }, [baselines, sample])

  useEffect(() => {
    const element = video.current
    if (!element || !active) return
    let live = true
    let frame
    let previous = -2
    const update = (time) => {
      const next = sampleIndex(telemetry, time * 1000)
      if (next !== previous) {
        previous = next
        setIndex(next)
      }
    }
    const seek = () => update(element.currentTime)
    const hasFrames = typeof element.requestVideoFrameCallback === 'function'
    const readFrame = (_, { mediaTime }) => {
      if (!live) return
      update(mediaTime)
      frame = element.requestVideoFrameCallback(readFrame)
    }
    queueMicrotask(() => { if (live) seek() })
    element.addEventListener('seeked', seek)
    if (hasFrames) frame = element.requestVideoFrameCallback(readFrame)
    else element.addEventListener('timeupdate', seek)
    return () => {
      live = false
      element.removeEventListener('seeked', seek)
      if (hasFrames) element.cancelVideoFrameCallback(frame)
      else element.removeEventListener('timeupdate', seek)
    }
  }, [active, telemetry, video])

  if (!sample) return <p>Chưa có mẫu tại thời điểm này.</p>
  const badge = getBadgeState(sample.fps)
  return <div className="reel-hud" aria-label="Telemetry">
    <span>{source.kind === 'demo' ? 'Telemetry mô phỏng' : 'Nguồn: ' + source.kind}</span>
    <span className="reel-badge" data-state={badge}>{badge}</span>
    <span className="reel-ticker" aria-hidden="true" />
    <dl>
      <div><dt>FPS</dt><dd>{sample.fps}</dd></div>
      <div><dt>Giật dọc</dt><dd>{sample.verticalRecoilDeg.toFixed(2)}°</dd></div>
      <div><dt>Lệch đồng bộ</dt><dd>{sample.syncOffsetMs} ms</dd></div>
      <div><dt>Δ vùng {sample.zone}</dt><dd>{variance === null ? 'N/A' : variance.toFixed(2) + '°'}</dd></div>
    </dl>
  </div>
}
