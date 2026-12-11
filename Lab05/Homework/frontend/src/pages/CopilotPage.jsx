import { useEffect, useState } from 'react'
import { useReels } from '../hooks/useReels.js'
import { readEvidence, useEvidenceTools } from '../agent/useEvidenceTools.js'

import { useDraftTool } from '../agent/useDraftTool.js'
import AppealPreviewDialog, { EvidenceSources } from '../components/AppealPreviewDialog.jsx'

export default function CopilotPage() {
  const { reels, error, loading } = useReels()
  const [id, setId] = useState('')
  const [task, setTask] = useState(null)
  const [result, setResult] = useState(null)
  const selected = id || reels[0]?._id || ''
  const [summary, setSummary] = useState('')
  const [draftStatus, setDraftStatus] = useState('')
  const [pending, setPending] = useState(false)
  const { preview, draft, setDraft, execute } = useDraftTool()
  useEvidenceTools()

  async function requestDraft(event) {
    event.preventDefault()
    setDraftStatus('')
    setPending(true)
    try {
      await execute({ reelId: selected, verifiedData: { summary } })
    } catch (failure) {
      if (failure.name !== 'AbortError') setDraftStatus(failure.message)
    } finally {
      setPending(false)
    }
  }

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
    <form onSubmit={requestDraft}>
      <label className="field">Tóm tắt kiến nghị
        <textarea rows={3} value={summary} required maxLength={500}
          onChange={(event) => setSummary(event.target.value)} />
      </label>
      <button type="submit" disabled={!selected || !summary.trim() || pending}>Xem trước bản nháp</button>
    </form>
    {draftStatus && <p role="status">{draftStatus}</p>}
    {preview && <AppealPreviewDialog {...preview} />}
    {draft && <article className="panel">
      <h2>Bản nháp đã lưu trong trang</h2>
      <label className="field">Nội dung
        <textarea rows={3} value={draft.summary} maxLength={500}
          onChange={(event) => setDraft({ ...draft, summary: event.target.value })} />
      </label>
      <EvidenceSources preview={draft} />
    </article>}
  </section>
}
