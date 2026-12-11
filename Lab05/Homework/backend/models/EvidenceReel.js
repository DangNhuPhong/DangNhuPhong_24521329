import mongoose from 'mongoose'

const source = new mongoose.Schema({
  kind: { type: String, enum: ['official', 'measured', 'demo'], required: true },
  reference: { type: String, required: true },
  note: { type: String, required: true },
}, { _id: false })

const sample = new mongoose.Schema({
  atMs: { type: Number, min: 0, required: true },
  fps: { type: Number, min: 0, required: true },
  verticalRecoilDeg: { type: Number, required: true },
  syncOffsetMs: { type: Number, required: true },
  zone: { type: String, required: true },
}, { _id: false })

const evidenceReel = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  player: { type: String, required: true },
  stage: { type: String, required: true },
  videoUrl: { type: String, required: true },
  endorsements: { type: Number, default: 0, min: 0 },
  source: { type: source, required: true },
  telemetry: {
    type: [sample],
    validate: (samples) => samples.every((value, i) => !i || samples[i - 1].atMs < value.atMs),
  },
  baselines: { type: Map, of: Number },
  publication: {
    publishedDate: String,
    publishedAt: Date,
    precision: String,
    url: String,
  },
  clip: {
    capturedAt: { type: Date, default: null },
    precision: String,
    source: String,
  },
})

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReel, 'lab5_homework_reels')
