import { randomUUID } from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Schema, model } from 'mongoose';
import type { SignInput } from './contracts.js';
import { ApiError } from './httpError.js';

const uploadSchema = new Schema({
  uploadId: { type: String, required: true, unique: true },
  ownerUid: { type: String, required: true },
  key: { type: String, required: true },
  size: { type: Number, required: true },
  mimeType: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});
uploadSchema.index({ ownerUid: 1, expiresAt: 1 });
export const Upload = model('Upload', uploadSchema);

let s3: S3Client | undefined;
export function storage() {
  const { AWS_REGION, S3_BUCKET: bucket, CDN_BASE_URL } = process.env;
  if (!AWS_REGION || !bucket || !CDN_BASE_URL) throw new ApiError(503, 'Media service is not configured');
  const cdn = new URL(CDN_BASE_URL);
  if (cdn.protocol !== 'https:') throw new ApiError(503, 'CDN requires HTTPS');
  s3 ??= new S3Client({ region: AWS_REGION, requestChecksumCalculation: 'WHEN_REQUIRED' });
  return { s3, bucket, cdn: cdn.href.replace(/\/$/, '') };
}

export async function signUpload(s3: S3Client, bucket: string, key: string, input: SignInput) {
  const expiresIn = 120;
  const uploadUrl = await getSignedUrl(s3, new PutObjectCommand({
    Bucket: bucket, Key: key, ContentType: input.mimeType,
    ContentLength: input.size, IfNoneMatch: '*',
  }), {
    expiresIn, signableHeaders: new Set(['content-type', 'content-length', 'if-none-match']),
  });
  const headers = new URL(uploadUrl).searchParams.get('X-Amz-SignedHeaders')?.split(';') ?? [];
  if (!['content-type', 'content-length', 'if-none-match'].every((header) => headers.includes(header))) {
    throw new Error('Missing signed upload headers');
  }
  return { uploadUrl, expiresIn };
}

const pending = new Set<string>();
export async function issueUpload(ownerUid: string, input: SignInput) {
  if (pending.has(ownerUid)) throw new ApiError(429, 'Wait for the current signing request');
  pending.add(ownerUid);
  try {
    const { s3, bucket } = storage();
    const now = new Date();
    if (await Upload.countDocuments({ ownerUid, expiresAt: { $gt: now } }) >= 5) {
      throw new ApiError(429, 'Too many active uploads');
    }
    const uploadId = randomUUID();
    const key = 'staging/' + uploadId;
    const signed = await signUpload(s3, bucket, key, input);
    await Upload.create({ uploadId, ownerUid, key, ...input, expiresAt: new Date(+now + 10 * 60_000) });
    return { uploadId, ...signed };
  } finally {
    pending.delete(ownerUid);
  }
}
