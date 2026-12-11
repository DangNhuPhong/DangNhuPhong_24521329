import { rateLimit } from 'express-rate-limit'
import { compareTimeline } from '../timeline.js'
import { Router } from 'express'
import mongoose from 'mongoose'
import { EvidenceReel } from '../models/EvidenceReel.js'

import { endorse } from '../endorse.js'
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js'

export const reels = Router()
const reelReadLimit = rateLimit({
  windowMs: 60_000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests' },
})
const summary = 'title player stage videoUrl endorsements source'

function positiveInteger(raw, fallback) {
  if (raw === undefined) return fallback
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return NaN
  return Number(raw)
}

reels.get('/', reelReadLimit, async (req, res) => {
  const page = positiveInteger(req.query.page, 1)
  const limit = positiveInteger(req.query.limit, 20)
  const skip = (page - 1) * limit
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger(skip) || limit > 100) {
    return res.status(400).json({ error: 'Invalid pagination' })
  }
  const [items, total] = await Promise.all([
    EvidenceReel.find().select(summary).sort({ _id: 1 }).skip(skip).limit(limit).lean(),
    EvidenceReel.countDocuments(),
  ])
  return res.json({ items, total, page, limit })
})

function validateReelId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({ error: 'Invalid reel ID' })
  return next()
}

reels.get('/:id/telemetry', reelReadLimit, validateReelId, async (req, res) => {
  const reel = await EvidenceReel.findById(req.params.id).select('telemetry source baselines').lean()
  if (!reel) return res.status(404).json({ error: 'Reel not found' })
  return res.json({ reelId: reel._id, telemetry: reel.telemetry, source: reel.source, baselines: reel.baselines })
})

reels.get('/:id/timeline', reelReadLimit, validateReelId, async (req, res) => {
  const reel = await EvidenceReel.findById(req.params.id).select('publication clip').lean()
  if (!reel) return res.status(404).json({ error: 'Reel not found' })
  const { publication, clip } = reel
  return res.json({ publication, clip, comparison: compareTimeline(publication, clip) })
})

reels.patch('/:id/endorse', verifyFirebaseToken, validateReelId, endorse(200))
reels.post('/:id/signatures', verifyFirebaseToken, validateReelId, endorse(201))
