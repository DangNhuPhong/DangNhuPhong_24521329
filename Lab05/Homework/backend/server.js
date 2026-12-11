import 'dotenv/config'
import mongoose from 'mongoose'
import { AppealSignature } from './models/AppealSignature.js'
import { createApp } from './app.js'
import { initializeFirebase } from './firebase.js'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
initializeFirebase(process.env.FIREBASE_PROJECT_ID)
await mongoose.connect(process.env.MONGODB_URI)
await AppealSignature.createCollection()
await AppealSignature.createIndexes()
const port = Number(process.env.PORT ?? 3004)
const server = createApp().listen(port, '0.0.0.0', () => console.log('Lab 5 API on port', port))

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => {
    void mongoose.disconnect().catch(() => { process.exitCode = 1 })
  }))
}
