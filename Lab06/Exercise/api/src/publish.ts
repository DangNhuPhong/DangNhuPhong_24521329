import { CopyObjectCommand, GetObjectCommand, HeadObjectCommand, S3ServiceException } from '@aws-sdk/client-s3';
import { fileTypeFromBuffer } from 'file-type';
import * as z from 'zod/v4';
import type { Identity } from './auth.js';
import { CreatePostSchema, ImageMime } from './contracts.js';
import { ApiError } from './httpError.js';
import { storage, Upload } from './media.js';
import { Post, serializePost } from './post.js';

export async function detectImage(bytes: Uint8Array, mimeType: string) {
  try {
    const detected = await fileTypeFromBuffer(bytes);
    return detected?.mime === mimeType && ImageMime.safeParse(detected.mime).success ? detected : undefined;
  } catch {
    return undefined;
  }
}

async function publishImage(ownerUid: string, uploadId: string) {
  const upload = await Upload.findOne({ uploadId, ownerUid, expiresAt: { $gt: new Date() } }).lean();
  if (!upload) throw new ApiError(404, 'Upload not found or expired');
  const { s3, bucket, cdn } = storage();
  const input = { Bucket: bucket, Key: upload.key };
  try {
    const head = await s3.send(new HeadObjectCommand(input));
    if (head.ContentLength !== upload.size || head.ContentType !== upload.mimeType || !head.ETag) {
      throw new ApiError(415, 'Image metadata does not match');
    }
    const object = await s3.send(new GetObjectCommand({ ...input, Range: 'bytes=0-4099', IfMatch: head.ETag }));
    const bytes = await object.Body?.transformToByteArray();
    const image = bytes && await detectImage(bytes, upload.mimeType);
    if (!image) throw new ApiError(415, 'Image signature does not match');
    const key = 'public/' + uploadId + '.' + image.ext;
    await s3.send(new CopyObjectCommand({
      Bucket: bucket, Key: key, CopySource: bucket + '/' + upload.key,
      CopySourceIfMatch: head.ETag, ContentType: image.mime, MetadataDirective: 'REPLACE',
    }));
    return cdn + '/' + key;
  } catch (error) {
    if (error instanceof S3ServiceException && [404, 409, 412].includes(error.$metadata.httpStatusCode ?? 0)) {
      throw new ApiError(409, 'Staging object is missing or changed');
    }
    throw error;
  }
}

export async function createPost(user: Identity, { caption, uploadId }: z.infer<typeof CreatePostSchema>) {
  const findExisting = () => Post.findOne({ authorUid: user.uid, mediaUploadId: uploadId }).lean();
  if (uploadId) {
    const existing = await findExisting();
    if (existing) return { status: 200, post: serializePost(existing) };
  }

  const mediaUrl = uploadId ? await publishImage(user.uid, uploadId) : null;
  try {
    const stored = await Post.create({
      authorUid: user.uid, username: user.username, caption, mediaUrl,
      ...(uploadId && { mediaUploadId: uploadId }),
    });
    return { status: 201, post: serializePost(stored) };
  } catch (error) {
    if (uploadId && error instanceof Error && 'code' in error && error.code === 11000) {
      const existing = await findExisting();
      if (existing) return { status: 200, post: serializePost(existing) };
    }
    throw error;
  }
}
