import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import express from 'express'
import { verifyFirebaseToken } from './middleware/verifyFirebaseToken.js'
import { chat } from './routes/chat.js'
import { reels } from './routes/reels.js'

const frontend = fileURLToPath(new URL('../frontend/dist/', import.meta.url))
const notFound = (_req, res) => res.status(404).json({ error: 'Route not found' })

export function createApp({ serveFrontend = process.env.SERVE_FRONTEND === 'true' } = {}) {
  const app = express()
  const hops = Number(process.env.TRUST_PROXY_HOPS ?? 0)
  if (Number.isSafeInteger(hops) && hops > 0) app.set('trust proxy', hops)
  app.use(express.json({ limit: '16kb' }))
  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.get('/api/me', verifyFirebaseToken, (req, res) => res.json({ uid: req.user.uid }))
  app.use('/api/v2/reels', reels)
  app.use('/api/v2/chat', chat)
  app.use('/api', notFound)

  if (serveFrontend) {
    app.use(express.static(frontend))
    app.get('/{*splat}', (req, res, next) => {
      if (!req.get('Accept')?.includes('text/html') || !req.accepts('html')) return next()
      return res.sendFile(join(frontend, 'index.html'))
    })
  }
  app.use(notFound)
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error)
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' })
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' })
    if (error.status === 404) return notFound(_req, res)
    console.error('API request failed:', error.name)
    return res.status(500).json({ error: 'Internal server error' })
  })
  return app
}
