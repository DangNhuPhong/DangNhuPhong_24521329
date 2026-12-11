import 'dotenv/config'
import mongoose from 'mongoose'
import { demoReels } from './data/demoReels.js'
import { EvidenceReel } from './models/EvidenceReel.js'

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || undefined })
try {
  await EvidenceReel.createIndexes()
  for (const reel of demoReels) {
    await EvidenceReel.updateOne({ slug: reel.slug }, {
      $set: reel,
      $setOnInsert: { endorsements: 0 },
    }, { upsert: true, runValidators: true })
  }
  console.log('Seeded', demoReels.length, 'demo reels')
} finally {
  await mongoose.disconnect()
}
