import { useEffect, useRef } from 'react'

export function EvidenceSources({ preview }) {
  const { evidence, timeline } = preview
  return <dl>
    <dt>Nguồn telemetry · {evidence.source.kind}</dt>
    <dd>{evidence.source.reference} · {evidence.source.note}</dd>
    <dt>Mốc công bố</dt>
    <dd>{timeline.publication?.publishedDate ?? 'N/A'} · {timeline.publication?.precision ?? 'N/A'}</dd>
    <dd>{timeline.publication?.url}</dd>
    <dt>Mốc ghi clip</dt>
    <dd>{timeline.clip?.capturedAt ?? 'Chưa có mốc giờ xác minh'} · {timeline.clip?.precision ?? 'N/A'}</dd>
    <dt>Chênh lệch</dt>
    <dd>{timeline.comparison.deltaMs === null ? timeline.comparison.reason : timeline.comparison.deltaMs + ' ms'}</dd>
  </dl>
}

export default function AppealPreviewDialog({ data, close }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return <dialog ref={dialog} aria-labelledby="appeal-heading" className="appeal-dialog panel"
    onClose={(event) => { if (!event.currentTarget.open) close(false) }}
    onCancel={(event) => {
      event.preventDefault()
      close(false)
    }}>
    <h2 id="appeal-heading">Xem trước bản nháp</h2>
    <p>{data.summary}</p>
    <EvidenceSources preview={data} />
    <div className="actions">
      <button type="button" autoFocus onClick={() => close(false)}>Hủy</button>
      <button type="button" onClick={() => close(true)}>Tạo bản nháp</button>
    </div>
  </dialog>
}
