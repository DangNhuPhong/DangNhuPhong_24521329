import { useEffect, useState } from 'react'
import { useReels } from '../hooks/useReels.js'
import { readEvidence, useEvidenceTools } from '../agent/useEvidenceTools.js'

export default function CopilotPage() {
  const { reels, error, loading } = useReels()
  const [id, setId] = useState('')
  const [task, setTask] = useState(null)
  const [result, setResult] = useState(null)
  const selected = id || reels[0]?._id || ''
  useEvidenceTools()

  useEffect(() => {
    if (!task) return
    const controller = new AbortController()
    void readEvidence(task.endpoint, { reelId: task.reelId }, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setResult({ task, data }) })
      .catch((failure) => {
        if (!controller.signal.aborted) setResult({ task, error: failure.message })
      })
    return () => controller.abort()
  }, [task])

  function read(endpoint) {
    setTask({ endpoint, reelId: selected })
  }

  return <section className="page">
    <h1>Evidence Copilot</h1>
    {loading && <p role="status">Đang tải danh sách reel…</p>}
    {error && <p role="alert" className="error">{error}</p>}
    <label className="field">Reel
      <select value={selected} onChange={(event) => {
        setId(event.target.value)
        setTask(null)
      }}>
        {!reels.length && <option value="">Chưa có reel</option>}
        {reels.map((reel) => <option key={reel._id} value={reel._id}>{reel.title}</option>)}
      </select>
    </label>
    <div className="actions">
      <button type="button" disabled={!selected} onClick={() => read('telemetry')}>Đọc telemetry</button>
      <button type="button" disabled={!selected} onClick={() => read('timeline')}>Đối chiếu timeline</button>
    </div>
    {task && result?.task !== task && <p role="status">Đang tải dữ liệu…</p>}
    {task && result?.task === task && (result.error
      ? <p role="alert" className="error">{result.error}</p>
      : <div className="panel"><pre>{JSON.stringify(result.data, null, 2)}</pre></div>)}
  </section>
}
