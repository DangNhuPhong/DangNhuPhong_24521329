import { chat } from './routes/chat.js'
import { reels } from './routes/reels.js'
import { verifyFirebaseToken } from './middleware/verifyFirebaseToken.js'
import express from 'express'

export function createApp() {
  const app = express()
  const hops = Number(process.env.TRUST_PROXY_HOPS ?? 0)
  if (Number.isSafeInteger(hops) && hops > 0) app.set('trust proxy', hops)
  app.use(express.json({ limit: '16kb' }))
  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.get('/api/me', verifyFirebaseToken, (req, res) => res.json({ uid: req.user.uid }))
  app.use('/api/v2/reels', reels)
  app.use('/api/v2/chat', chat)
  app.use((_req, res) => res.status(404).json({ error: 'Route not found' }))
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error)
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' })
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' })
    console.error('API request failed:', error.name)
    return res.status(500).json({ error: 'Internal server error' })
  })
  return app
}
