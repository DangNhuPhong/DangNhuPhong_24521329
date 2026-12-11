import { setTimeout as wait } from 'node:timers/promises'
import mongoose from 'mongoose'
import { Message, serializeMessage } from './models/Message.js'
import { channelForRoom, roomIds } from './rooms.js'

const pipeline = [{
  $match: { operationType: 'insert', 'fullDocument.roomId': { $in: roomIds } },
}]
const expiredCodes = new Set([136, 260, 280, 286])

export function startChatStream(pusher) {
  if (!pusher || process.env.CHAT_STREAM_ENABLED === 'false') return async () => {}
  const db = mongoose.connection.db
  const collection = db.collection(Message.collection.name)
  const stop = new AbortController()
  let stream
  let resumeAfter
  let startAtOperationTime

  async function run() {
    let backoff = 500
    while (!stop.signal.aborted) {
      try {
        if (!resumeAfter && !startAtOperationTime) {
          const status = await db.command({ hello: 1 })
          startAtOperationTime = status.operationTime ?? status.$clusterTime?.clusterTime
          if (!startAtOperationTime) throw new Error('Change Stream requires a replica set')
        }
        if (stop.signal.aborted) break
        stream = collection.watch(pipeline, resumeAfter ? { resumeAfter } : { startAtOperationTime })
        for await (const change of stream) {
          if (stop.signal.aborted) break
          const message = serializeMessage(change.fullDocument)
          await pusher.trigger(channelForRoom(message.roomId), 'chat-message', message)
          resumeAfter = change._id
          backoff = 500
        }
      } catch (error) {
        if (!stop.signal.aborted) {
          console.warn('Chat stream retry:', error.name, Number.isInteger(error.code) ? error.code : '')
        }
        if (expiredCodes.has(error.code)) {
          resumeAfter = undefined
          startAtOperationTime = undefined
        }
      } finally {
        await stream?.close().catch(() => {})
        stream = undefined
      }
      if (stop.signal.aborted) break
      await wait(backoff, undefined, { signal: stop.signal }).catch((error) => {
        if (error.name !== 'AbortError') throw error
      })
      backoff = Math.min(15000, backoff * 2)
    }
  }

  const worker = run()
  return async () => {
    stop.abort()
    await stream?.close().catch(() => {})
    await worker
  }
}
