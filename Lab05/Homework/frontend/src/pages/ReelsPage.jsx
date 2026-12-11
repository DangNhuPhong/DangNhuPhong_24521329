import { useState } from 'react'
import { useAuth } from '../context/authContext.js'
import { useAppDispatch, useAppState } from '../context/appContexts.js'
import { useReels } from '../hooks/useReels.js'
import { selectReels } from '../lib/reelFilters.js'

import ReelsFeed from '../components/ReelsFeed.jsx'
import '../styles/Reels.css'

export default function ReelsPage() {
  const { user } = useAuth()
  return <ReelsContent key={user?.uid ?? 'guest'} />
}

function ReelsContent() {
  const [signed, setSigned] = useState({})
  const [counts, setCounts] = useState({})
  function onCount(id, count) {
    setCounts((current) => ({ ...current, [id]: count }))
  }
  function endorsementFor(reel) {
    return {
      count: counts[reel._id] ?? reel.endorsements,
      signed: Boolean(signed[reel._id]),
      onCount,
      onEndorsed(id, count) {
        setSigned((current) => ({ ...current, [id]: true }))
        if (count !== undefined) onCount(id, count)
      },
    }
  }
  const state = useAppState()
  const dispatch = useAppDispatch()
  const { reels, loading, error } = useReels()
  const { visible, currentPage, pageCount } = selectReels(reels, state, 3)
  return <section className="page">
    <h1>Telemetry Reels</h1>
    {['player', 'stage'].map((field) => <div key={field} className="actions reel-filters"
      role="group" aria-label={field === 'player' ? 'Tuyển thủ' : 'Vòng đấu'}>
      {['all', ...new Set(reels.map((reel) => reel[field]))].map((value) =>
        <button type="button" key={value} aria-pressed={state[field] === value}
          onClick={() => dispatch({ type: field, value })}>
          {value === 'all' ? (field === 'player' ? 'Mọi tuyển thủ' : 'Mọi vòng đấu') : value}
        </button>)}
    </div>)}
    <div className="actions reel-filters" aria-label="Phân trang">
      <button type="button" disabled={currentPage === 1}
        onClick={() => dispatch({ type: 'page', value: currentPage - 1 })}>Trang trước</button>
      <span>{currentPage} / {pageCount}</span>
      <button type="button" disabled={currentPage === pageCount}
        onClick={() => dispatch({ type: 'page', value: currentPage + 1 })}>Trang sau</button>
    </div>
    {loading && <p role="status">Đang tải reel…</p>}
    {error && <p role="alert" className="error">{error}</p>}
    {!loading && !error && !visible.length && <p>Không có reel phù hợp.</p>}
    {visible.length > 0 && <ReelsFeed key={visible.map((reel) => reel._id).join(',')} reels={visible} endorsementFor={endorsementFor} />}
  </section>
}
