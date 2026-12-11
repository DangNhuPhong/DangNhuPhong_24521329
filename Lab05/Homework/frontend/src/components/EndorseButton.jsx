import { useState } from 'react'
import { useAuth } from '../context/authContext.js'
import { api } from '../lib/api.js'

export default function EndorseButton({ reel, signed, count, onEndorsed, onCount }) {
  const { user } = useAuth()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit() {
    setPending(true)
    setError('')
    const path = '/v2/reels/' + reel._id
    try {
      const token = await user.getIdToken()
      const result = await api(path + '/endorse', { method: 'PATCH', token })
      onEndorsed(reel._id, result.endorsements)
    } catch (error) {
      if (error.status === 409) {
        onEndorsed(reel._id)
        try {
          for (let page = 1; ; page += 1) {
            const data = await api('/v2/reels?page=' + page + '&limit=100')
            const match = data.items.find((item) => item._id === reel._id)
            if (match) { onCount(reel._id, match.endorsements); break }
            if (page * data.limit >= data.total) break
          }
        } catch {
          setError('Chưa thể cập nhật số lượt ký.')
        }
      } else {
        setError(error.message)
      }
    } finally {
      setPending(false)
    }
  }

  return <div className="actions">
    <button type="button" aria-pressed={signed} disabled={!user || pending || signed} onClick={submit}>
      {signed ? 'Bạn đã ký' : pending ? 'Đang ký…' : 'Ủng hộ'} · {count}
    </button>
    {!user && <span>Đăng nhập Google để ký</span>}
    {error && <span role="alert" className="error">{error}</span>}
  </div>
}
