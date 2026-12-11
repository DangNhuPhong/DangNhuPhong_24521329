import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import test from 'node:test'
import { getAuth } from 'firebase-admin/auth'
import mongoose from 'mongoose'
import { createApp } from './app.js'
import { startChatStream } from './changeStream.js'
import { demoReels } from './data/demoReels.js'
import { initializeFirebase } from './firebase.js'
import { AppealSignature } from './models/AppealSignature.js'
import { EvidenceReel } from './models/EvidenceReel.js'
import { Message } from './models/Message.js'

const uri = process.env.LAB5_TEST_MONGODB_URI
test('replica set: endpoint concurrency, rollback, reads, and room broadcasts', { skip: !uri, timeout: 45_000 },
  async (t) => {
    await mongoose.connect(uri, { dbName: 'lab5_test_' + randomUUID().replaceAll('-', '') })
    let server
    let closeStream
    t.after(async () => {
      await closeStream?.()
      if (server) await new Promise((resolve) => server.close(resolve))
      try {
        await mongoose.connection.dropDatabase()
      } finally {
        await mongoose.disconnect()
      }
    })
    initializeFirebase('lab5-testing')
    t.mock.method(getAuth(), 'verifyIdToken', async (token) => {
      if (!['a', 'b', 'rollback'].includes(token)) throw new Error('Invalid token')
      return { uid: token, name: 'Lab 5' }
    })
    await AppealSignature.createIndexes()
    await Message.createIndexes()
    const publishAttempts = []
    closeStream = startChatStream({
      async trigger(channel, event, message) {
        publishAttempts.push({ channel, event, message })
        if (publishAttempts.length === 1) throw new Error('Test retry')
      },
    })
    const reel = await EvidenceReel.create(demoReels[0])
    server = createApp().listen(0, '127.0.0.1')
    await once(server, 'listening')
    async function request(path, { method = 'GET', token, body } = {}) {
      const headers = {}
      if (token) headers.Authorization = 'Bearer ' + token
      if (body) headers['Content-Type'] = 'application/json'
      return fetch('http://127.0.0.1:' + server.address().port + '/api/v2' + path, {
        method, headers, body: body && JSON.stringify(body),
      })
    }

    const reelPath = '/reels/' + reel._id
    const results = await Promise.all(Array.from({ length: 10 }, (_, i) => i % 2
      ? request(reelPath + '/signatures', { method: 'POST', token: 'a' })
      : request(reelPath + '/endorse', { method: 'PATCH', token: 'a' })))
    assert.equal(results.filter(({ status }) => status === 409).length, 9)
    const winner = results.find(({ ok }) => ok)
    assert.equal((await winner.json()).endorsements, 1)
    assert.equal(await AppealSignature.countDocuments(), 1)

    assert.equal((await request(reelPath + '/signatures', { method: 'POST', token: 'b' })).status, 201)
    const absent = '/reels/' + new mongoose.Types.ObjectId()
    assert.equal((await request(absent + '/endorse', { method: 'PATCH', token: 'b' })).status, 404)
    const update = t.mock.method(EvidenceReel, 'findByIdAndUpdate', () => {
      throw new Error('Rollback checkpoint')
    })
    try {
      assert.equal((await request(reelPath + '/endorse', { method: 'PATCH', token: 'rollback' })).status, 500)
    } finally {
      update.mock.restore()
    }
    assert.equal(await AppealSignature.countDocuments(), 2)
    assert.equal((await EvidenceReel.findById(reel._id)).endorsements, 2)

    const seed = () => promisify(execFile)(process.execPath, ['seedReels.js'], {
      env: { ...process.env, MONGODB_URI: uri, MONGODB_DB: mongoose.connection.name },
    })
    await seed()
    await seed()
    assert.equal(await EvidenceReel.countDocuments(), demoReels.length)
    assert.equal((await EvidenceReel.findById(reel._id)).endorsements, 2)

    assert.equal((await request('/reels/invalid/timeline')).status, 400)
    assert.equal((await request(absent + '/telemetry')).status, 404)
    assert.equal((await (await request(reelPath + '/timeline')).json()).comparison.deltaMs, null)
    const telemetry = await (await request(reelPath + '/telemetry')).json()
    assert.equal(telemetry.source.kind, 'demo')
    assert.deepEqual(telemetry.telemetry.map(({ atMs }) => atMs), [0, 750, 1600, 2500])
    for (let i = 0; i < 96; i += 1) {
      assert.equal((await request('/reels/invalid/timeline')).status, 400)
    }
    assert.equal((await request('/reels')).status, 429)

    const roomA = '/chat/rooms/community-appeal/messages'
    const roomB = '/chat/rooms/hen-ho-nhung-khong-yeu/messages'
    const posted = await request(roomA, { method: 'POST', token: 'a', body: { text: '  Tin thử  ' } })
    assert.equal(posted.status, 201)
    const message = await posted.json()
    assert.equal(message.text, 'Tin thử')
    assert.deepEqual((await (await request(roomA, { token: 'b' })).json()).items, [message])
    assert.deepEqual((await (await request(roomB, { token: 'b' })).json()).items, [])
    assert.equal((await request('/chat/pusher/auth', {
      token: 'a', method: 'POST', body: { socket_id: '123.456', channel_name: 'private-elsewhere' },
    })).status, 403)
    for (let i = 0; i < 40 && publishAttempts.length < 2; i += 1) await wait(100)
    assert.equal(publishAttempts.length, 2)
    assert.equal(publishAttempts[1].channel, 'private-room-community-appeal')
    assert.equal(publishAttempts[1].event, 'chat-message')
    assert.equal(publishAttempts[1].message._id, message._id)
  })
