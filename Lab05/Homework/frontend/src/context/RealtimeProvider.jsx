import { useEffect, useState } from 'react'
import Pusher from 'pusher-js'
import { api } from '../lib/api.js'
import { RealtimeContext } from './realtimeContext.js'

const { VITE_PUSHER_KEY: key, VITE_PUSHER_CLUSTER: cluster } = import.meta.env

export default function RealtimeProvider({ user, children }) {
  const [client, setClient] = useState(null)

  useEffect(() => {
    if (!user || !key || !cluster) return
    const controller = new AbortController()
    let connection
    queueMicrotask(() => {
      if (controller.signal.aborted) return
      connection = new Pusher(key, {
        cluster, forceTLS: true, enabledTransports: ['ws'],
        channelAuthorization: {
          customHandler({ socketId, channelName }, callback) {
            void user.getIdToken().then((token) => api('/v2/chat/pusher/auth', {
              method: 'POST', token, signal: controller.signal,
              body: JSON.stringify({ socket_id: socketId, channel_name: channelName }),
            })).then(
              (data) => callback(null, data),
              (error) => callback(error, null),
            )
          },
        },
      })
      setClient(connection)
    })
    return () => {
      controller.abort()
      connection?.disconnect()
    }
  }, [user])

  return <RealtimeContext.Provider value={{ client, configured: Boolean(key && cluster) }}>
    {children}
  </RealtimeContext.Provider>
}
