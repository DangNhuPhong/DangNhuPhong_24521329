import { CopyObjectCommand, GetObjectCommand, HeadObjectCommand, S3Client, S3ServiceException } from '@aws-sdk/client-s3';
import { Types } from 'mongoose';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Upload } from './media.js';
import { Post } from './post.js';
import { createPost } from './publish.js';

const uploadId = '0556c93c-6fe9-472d-98d1-37399e6ee2b8';
const key = 'staging/' + uploadId;
const user = { uid: 'fixture-owner', username: 'Fixture owner' };
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZIoAAAAASUVORK5CYII=', 'base64');
const lean = <T>(record: T) => ({ lean: async () => record });
const upload = { key, size: png.byteLength, mimeType: 'image/png' };
const stored = {
  ...user, authorUid: user.uid, caption: 'Fixture', createdAt: new Date(), _id: new Types.ObjectId(),
  mediaUrl: 'https://example.test/public/' + uploadId + '.png',
};
type FindUpload = ReturnType<typeof Upload.findOne>;
type FindPost = ReturnType<typeof Post.findOne>;

beforeEach(() => {
  vi.stubEnv('AWS_REGION', 'ap-southeast-1');
  vi.stubEnv('S3_BUCKET', 'fixture-bucket');
  vi.stubEnv('CDN_BASE_URL', 'https://example.test');
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});
it('requires an active upload owned by the caller before accessing S3', async () => {
  vi.spyOn(Post, 'findOne').mockReturnValue(lean(null) as unknown as FindPost);
  const find = vi.spyOn(Upload, 'findOne').mockReturnValue(lean(null) as unknown as FindUpload);
  const send = vi.spyOn(S3Client.prototype, 'send');
  await expect(createPost(user, { uploadId, caption: 'Fixture' })).rejects.toMatchObject({ status: 404 });
  expect(find).toHaveBeenCalledWith({ uploadId, ownerUid: user.uid, expiresAt: { $gt: expect.any(Date) } });
  expect(send).not.toHaveBeenCalled();
});
it('reports an unfinished upload without creating a post', async () => {
  vi.spyOn(Post, 'findOne').mockReturnValue(lean(null) as unknown as FindPost);
  vi.spyOn(Upload, 'findOne').mockReturnValue(lean(upload) as unknown as FindUpload);
  vi.spyOn(S3Client.prototype, 'send').mockRejectedValue(new S3ServiceException({
    name: 'NotFound', $fault: 'client', $metadata: { httpStatusCode: 404 },
  }));
  const write = vi.spyOn(Post, 'create');
  await expect(createPost(user, { uploadId, caption: 'Fixture' })).rejects.toMatchObject({ status: 409 });
  expect(write).not.toHaveBeenCalled();
});
it('pins the staging ETag and makes concurrent finalize idempotent', async () => {
  let persisted: typeof stored | null = null;
  vi.spyOn(Post, 'findOne').mockImplementation(() => lean(persisted) as unknown as FindPost);
  const write = vi.spyOn(Post, 'create').mockImplementation(async () => {
    if (persisted) throw Object.assign(new Error('Duplicate key'), { code: 11000 });
    persisted = stored;
    return stored as unknown as Awaited<ReturnType<typeof Post.create>>;
  });
  vi.spyOn(Upload, 'findOne').mockReturnValue(lean(upload) as unknown as FindUpload);
  const seen: unknown[] = [];
  vi.spyOn(S3Client.prototype, 'send').mockImplementation(async (command) => {
    seen.push(command);
    if (command instanceof HeadObjectCommand) return { ContentLength: png.length, ContentType: 'image/png', ETag: '"v1"' };
    if (command instanceof GetObjectCommand) return { Body: { transformToByteArray: async () => png } };
    return {};
  });
  const input = { uploadId, caption: 'Fixture' };
  const results = await Promise.all([createPost(user, input), createPost(user, input)]);
  expect(results.map(({ status }) => status).sort()).toEqual([200, 201]);
  expect(results[0].post).toEqual(results[1].post);
  expect(await createPost(user, input)).toMatchObject({ status: 200 });
  expect(write).toHaveBeenCalledTimes(2);
  expect(seen.find((command) => command instanceof GetObjectCommand)).toMatchObject({
    input: { Key: key, Range: 'bytes=0-4099', IfMatch: '"v1"' },
  });
  expect(seen.find((command) => command instanceof CopyObjectCommand)).toMatchObject({
    input: { Key: 'public/' + uploadId + '.png', CopySourceIfMatch: '"v1"', ContentType: 'image/png' },
  });
});
