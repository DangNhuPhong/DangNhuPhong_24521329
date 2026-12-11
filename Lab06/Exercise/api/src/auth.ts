import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import type { RequestHandler } from 'express';

export interface Identity { uid: string; username: string }
export type VerifyToken = (token: string) => Promise<DecodedIdToken>;

export const verifyFirebase: VerifyToken = (token) => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error('Firebase Admin is not configured');
  const app = getApps()[0] ?? initializeApp({ projectId, credential: applicationDefault() });
  return getAuth(app).verifyIdToken(token);
};

export function bearerGuard(verify: VerifyToken): RequestHandler {
  return async (req, res, next) => {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') ?? '');
    if (!match) {
      res.status(401).json({ error: 'Valid Bearer token required' });
      return;
    }
    try {
      const token = await verify(match[1]);
      res.locals.user = {
        uid: token.uid,
        username: typeof token.name === 'string' && token.name.trim() ? token.name.trim().slice(0, 60) : 'Người chơi',
      } satisfies Identity;
    } catch {
      res.status(401).json({ error: 'Valid Bearer token required' });
      return;
    }
    next();
  };
}
