import 'dotenv/config'
import { startChatStream } from './changeStream.js'
import { Message } from './models/Message.js'
import { getPusher } from './pusher.js'
import mongoose from 'mongoose'
import { AppealSignature } from './models/AppealSignature.js'
import { createApp } from './app.js'
import { initializeFirebase } from './firebase.js'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
initializeFirebase(process.env.FIREBASE_PROJECT_ID)
await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || undefined })
await Message.createCollection()
await Message.createIndexes()
await AppealSignature.createCollection()
await AppealSignature.createIndexes()
const closeStream = startChatStream(getPusher())
const port = Number(process.env.PORT ?? 3004)
const server = createApp().listen(port, '0.0.0.0', () => console.log('Lab 5 API on port', port))

let closing = false
async function shutdown() {
  if (closing) return
  closing = true
  const closed = new Promise((resolve) => server.close(resolve))
  try {
    await closeStream()
    await closed
  } finally {
    await mongoose.disconnect()
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    void shutdown().catch(() => { process.exitCode = 1 })
  })
}
