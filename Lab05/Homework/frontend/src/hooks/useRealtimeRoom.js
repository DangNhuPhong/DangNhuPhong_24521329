import { useCallback, useEffect, useRef, useState } from 'react'
import { useRealtime } from '../context/realtimeContext.js'
import { api } from '../lib/api.js'

export function useRealtimeRoom(roomId, user, dispatch) {
  const { client, configured } = useRealtime()
  const request = useRef(null)
  const [history, setHistory] = useState({ loading: true, error: '' })
  const [channelStatus, setChannelStatus] = useState('Đang kết nối realtime…')

  const refresh = useCallback(() => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const { signal } = controller
    void user.getIdToken().then((token) => api('/v2/chat/rooms/' + roomId + '/messages', { token, signal }))
      .then(({ items }) => {
        if (signal.aborted) return
        dispatch({ type: 'merge', roomId, items })
        setHistory({ loading: false, error: '' })
      }).catch((error) => {
        if (!signal.aborted) setHistory({ loading: false, error: error.message })
      })
  }, [roomId, user, dispatch])

  useEffect(() => {
    function visible() {
      if (document.visibilityState === 'visible') refresh()
    }
    refresh()
    document.addEventListener('visibilitychange', visible)
    return () => {
      request.current?.abort()
      document.removeEventListener('visibilitychange', visible)
    }
  }, [refresh])

  useEffect(() => {
    if (!client) return
    const name = 'private-room-' + roomId
    const channel = client.subscribe(name)
    const receive = (message) => {
      if (message.roomId === roomId) dispatch({ type: 'merge', roomId, items: [message] })
    }
    const ready = () => {
      setChannelStatus('Đã kết nối realtime')
      refresh()
    }
    const failed = () => setChannelStatus('Không thể xác thực kênh realtime.')
    const stateChanged = ({ current }) => {
      if (current !== 'connected') setChannelStatus('Realtime gián đoạn · đang chờ kết nối')
    }
    channel.bind('chat-message', receive)
    channel.bind('pusher:subscription_succeeded', ready)
    channel.bind('pusher:subscription_error', failed)
    client.connection.bind('state_change', stateChanged)
    queueMicrotask(() => {
      if (channel.subscribed && client.channel(name) === channel) ready()
    })
    return () => {
      channel.unbind('chat-message', receive)
      channel.unbind('pusher:subscription_succeeded', ready)
      channel.unbind('pusher:subscription_error', failed)
      client.connection.unbind('state_change', stateChanged)
      client.unsubscribe(name)
    }
  }, [client, roomId, dispatch, refresh])

  return { history, realtime: configured ? channelStatus : 'Chưa cấu hình Pusher.' }
}
