import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { createApp } from './app.js'

test('health, Bearer guards, and JSON API 404', async (t) => {
  const server = createApp({ serveFrontend: true }).listen(0, '127.0.0.1')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  await once(server, 'listening')
  const api = (path, options) => fetch('http://127.0.0.1:' + server.address().port + path, options)

  assert.deepEqual(await (await api('/api/health')).json(), { ok: true })
  assert.equal((await api('/api/me')).status, 401)
  assert.equal((await api('/api/me', { headers: { Authorization: 'Bearer invalid' } })).status, 401)
  const room = '/api/v2/chat/rooms/community-appeal/messages'
  for (const [path, method] of [[room, 'GET'], [room, 'POST'], ['/api/v2/chat/pusher/auth', 'POST']]) {
    assert.equal((await api(path, { method })).status, 401)
  }
  const missing = await api('/api/unknown', { headers: { Accept: 'text/html' } })
  assert.equal(missing.status, 404)
  assert.deepEqual(await missing.json(), { error: 'Route not found' })
})
