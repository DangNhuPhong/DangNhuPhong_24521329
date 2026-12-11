import { useState } from 'react'
import { api } from '../lib/api.js'

export default function ChatComposer({ roomId, user, dispatch }) {
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function send(event) {
    event.preventDefault()
    if (pending || !text.trim()) return
    setPending(true)
    setError('')
    try {
      const item = await api('/v2/chat/rooms/' + roomId + '/messages', {
        token: await user.getIdToken(), method: 'POST', body: JSON.stringify({ text }),
      })
      dispatch({ type: 'merge', roomId, items: [item] })
      setText('')
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return <form onSubmit={send} className="chat-composer">
    <label className="field">Tin nhắn
      <input required value={text} maxLength={500} readOnly={pending}
        onChange={(event) => setText(event.target.value)} />
    </label>
    <button className="chat-send-btn" disabled={pending || !text.trim()} type="submit">
      {pending ? 'Đang gửi…' : 'Gửi'}
    </button>
    {error && <p role="alert" className="error">{error}</p>}
  </form>
}
