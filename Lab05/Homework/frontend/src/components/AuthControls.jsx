import { useState } from 'react'
import { useAuth } from '../context/authContext.js'

export default function AuthControls() {
  const { user, ready, configured, login, logout } = useAuth()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function changeSession() {
    setPending(true)
    setError('')
    try {
      await (user ? logout() : login())
    } catch {
      setError('Không thể cập nhật phiên Google.')
    } finally {
      setPending(false)
    }
  }
  if (!configured) return <span className="muted">Chưa cấu hình Google</span>
  return <div className="actions">
    {user && <span>{user.displayName || user.email}</span>}
    <button type="button" disabled={!ready || pending} onClick={changeSession}>
      {user ? 'Đăng xuất' : 'Đăng nhập Google'}
    </button>
    {error && <span role="alert" className="error">{error}</span>}
  </div>
}
