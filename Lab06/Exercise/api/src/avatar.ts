import { randomUUID } from 'node:crypto';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import type { RequestHandler } from 'express';
import multer from 'multer';
import type { Identity } from './auth.js';
import { ImageMime, maxImageBytes } from './contracts.js';
import { ApiError } from './httpError.js';
import { storage } from './media.js';
import { detectImage } from './publish.js';

const attempts = new Map<string, number>();
let active = 0;
export const limitAvatar: RequestHandler = (_req, res, next) => {
  const { uid }: Identity = res.locals.user;
  const now = Date.now();
  for (const [key, expiresAt] of attempts) {
    if (expiresAt <= now) attempts.delete(key);
  }
  if (active >= 4 || attempts.has(uid) || attempts.size >= 2048) {
    next(new ApiError(429, 'Too many avatar requests'));
    return;
  }
  active++;
  attempts.set(uid, now + 10_000);
  res.once('close', () => { active--; });
  next();
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxImageBytes + 1, files: 1, fields: 0, parts: 2 },
  fileFilter(_req, file, done) {
    if (!ImageMime.safeParse(file.mimetype).success) {
      done(new ApiError(415, 'Unsupported avatar MIME'));
      return;
    }
    done(null, true);
  },
}).single('avatar');

export const avatarUpload: RequestHandler = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      next(new ApiError(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400, 'Avatar upload limit exceeded'));
      return;
    }
    next(error instanceof ApiError || !error ? error : new ApiError(400, 'Invalid multipart body'));
  });
};

export async function storeAvatar(bytes: Buffer, mimeType: string, extension: string) {
  const { s3, bucket, cdn } = storage();
  const key = 'public/avatars/' + randomUUID() + '.' + extension;
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: mimeType }));
  return cdn + '/' + key;
}

export function createAvatar(save = storeAvatar): RequestHandler {
  return async (req, res) => {
    if (!req.file) throw new ApiError(400, 'Avatar is required');
    if (req.file.size > maxImageBytes) throw new ApiError(413, 'Avatar upload limit exceeded');
    const image = await detectImage(req.file.buffer, req.file.mimetype);
    if (!image) throw new ApiError(415, 'Avatar signature does not match');
    res.status(201).json({ mediaUrl: await save(req.file.buffer, image.mime, image.ext) });
  };
}
