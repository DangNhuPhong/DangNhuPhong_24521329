import { useReducer, useRef, useState } from 'react'
import { useAuth } from '../context/authContext.js'
import RealtimeProvider from '../context/RealtimeProvider.jsx'
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js'
import { mergeMessages } from '../lib/chatReducer.js'
import { rooms } from '../lib/rooms.js'
import ChatComposer from '../components/ChatComposer.jsx'

import '../styles/Chat.css'

export default function ChatPage() {
  const { user } = useAuth()
  return <section className="page">
    <h1>Chat cộng đồng</h1>
    <RealtimeProvider key={user?.uid ?? 'guest'} user={user}>
      <Workspace user={user} />
    </RealtimeProvider>
  </section>
}

function Workspace({ user }) {
  const [room, setRoom] = useState(rooms[0])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerToggle = useRef(null)
  const heading = useRef(null)
  const [byRoom, dispatch] = useReducer(mergeMessages, {})
  const messages = byRoom[room.id] ?? []
  function chooseRoom(item) {
    setRoom(item)
    setDrawerOpen(false)
    if (drawerToggle.current.getClientRects().length) heading.current.focus()
  }

  return <div className="chat-workspace-container"><div className="chat-layout">
    <button type="button" className="drawer-toggle" ref={drawerToggle}
      aria-controls="chat-drawer" aria-expanded={drawerOpen}
      onClick={() => setDrawerOpen((open) => !open)}>Phòng chat</button>
    <aside id="chat-drawer" className="chat-drawer panel" aria-label="Phòng chat" data-open={drawerOpen}>
      {rooms.map((item) => <button type="button" key={item.id}
        className="chat-room-btn" aria-pressed={item.id === room.id} onClick={() => chooseRoom(item)}>
        {item.title}
      </button>)}
    </aside>
    <section className="chat-room panel">
      <h2 tabIndex={-1} ref={heading}>{room.title}</h2>
      <p>{room.description}</p>
      {user ? <RoomSession key={room.id} {...{ room, user, messages, dispatch }} /> :
        <p>Đăng nhập Google để đọc và gửi tin nhắn.</p>}
    </section>
  </div></div>
}

function RoomSession({ room, user, messages, dispatch }) {
  const { history, realtime } = useRealtimeRoom(room.id, user, dispatch)
  return <>
    {history.loading && <p role="status">Đang tải lịch sử…</p>}
    {history.error && <p role="alert" className="error">{history.error}</p>}
    <p className="muted" role="status">{realtime}</p>
    <ol role="log" aria-label={'Tin nhắn · ' + room.title} className="chat-log">
      {messages.map((message) => <li key={message._id} className="chat-bubble">
        <strong>{message.senderName}</strong>{' '}
        <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleTimeString('vi-VN')}</time>
        <p>{message.text}</p>
      </li>)}
    </ol>
    {!history.loading && !history.error && !messages.length && <p>Chưa có tin nhắn.</p>}
    <ChatComposer roomId={room.id} user={user} dispatch={dispatch} />
  </>
}
