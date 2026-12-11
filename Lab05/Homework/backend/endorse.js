import { createHash } from 'node:crypto'
import mongoose from 'mongoose'
import { AppealSignature } from './models/AppealSignature.js'
import { EvidenceReel } from './models/EvidenceReel.js'

export async function recordEndorsement(reelId, uid) {
  const voterHash = createHash('sha256').update(uid).digest('hex')
  return mongoose.connection.transaction(async (session) => {
    if (!(await EvidenceReel.exists({ _id: reelId }).session(session))) return null
    await AppealSignature.create([{ reelId, voterHash }], { session })
    return EvidenceReel.findByIdAndUpdate(reelId, { $inc: { endorsements: 1 } },
      { session, returnDocument: 'after' }).select('endorsements').orFail()
  })
}

export function endorse(successStatus) {
  return async (req, res) => {
    const reelId = req.params.id
    try {
      const reel = await recordEndorsement(reelId, req.user.uid)
      if (!reel) return res.status(404).json({ error: 'Reel not found' })
      return res.status(successStatus).json({ reelId, endorsements: reel.endorsements })
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ error: 'Already endorsed' })
      throw error
    }
  }
}
