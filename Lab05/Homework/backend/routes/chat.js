import { Router } from 'express'
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js'
import { Message, serializeMessage } from '../models/Message.js'
import { getPusher } from '../pusher.js'
import { allowedChannels, roomIds } from '../rooms.js'

export const chat = Router()
chat.use(verifyFirebaseToken)

chat.param('roomId', (_req, res, next, roomId) => {
  if (!roomIds.includes(roomId)) return res.status(404).json({ error: 'Room not found' })
  return next()
})

chat.get('/rooms/:roomId/messages', async (req, res) => {
  const messages = await Message.find({ roomId: req.params.roomId })
    .sort({ createdAt: -1, _id: -1 }).limit(100).lean()
  return res.json({ items: messages.reverse().map(serializeMessage) })
})

chat.post('/rooms/:roomId/messages', async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''
  if (!text || text.length > 500) return res.status(400).json({ error: 'Text must have 1–500 characters' })
  const { uid, name } = req.user
  const message = await Message.create({
    roomId: req.params.roomId,
    senderUid: uid,
    senderName: typeof name === 'string' && name.trim() ? name.trim().slice(0, 120) : 'Thành viên',
    text,
  })
  return res.status(201).json(serializeMessage(message))
})

chat.post('/pusher/auth', (req, res) => {
  const { socket_id: socketId, channel_name: channelName } = req.body ?? {}
  if (typeof socketId !== 'string' || socketId.length > 64 || !/^\d+\.\d+$/.test(socketId) ||
      typeof channelName !== 'string') return res.status(400).json({ error: 'Invalid channel credentials' })
  if (!allowedChannels.has(channelName)) return res.status(403).json({ error: 'Channel denied' })
  const pusher = getPusher()
  if (!pusher) return res.status(503).json({ error: 'Realtime is unavailable' })
  return res.json(pusher.authorizeChannel(socketId, channelName))
})
