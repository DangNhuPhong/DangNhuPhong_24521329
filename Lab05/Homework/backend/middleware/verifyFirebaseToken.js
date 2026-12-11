import { getAuth } from 'firebase-admin/auth'

export async function verifyFirebaseToken(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') ?? '')
  if (!match) return res.status(401).json({ error: 'Missing ID token' })
  try {
    req.user = await getAuth().verifyIdToken(match[1])
  } catch {
    return res.status(401).json({ error: 'Invalid ID token' })
  }
  return next()
}
