import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { S3Client } from '@aws-sdk/client-s3';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import { signUpload } from './media.js';

let server: Server;
let base: string;
const uploadId = '0556c93c-6fe9-472d-98d1-37399e6ee2b8';
const issue = vi.fn(async () => ({ uploadId, uploadUrl: 'https://example.test/staging', expiresIn: 120 } as const));
const saveAvatar = vi.fn(async () => 'https://example.test/public/avatar');
beforeAll(async () => {
  const app = createApp(async () => [], async (token) => {
    if (!token.startsWith('fixture-')) throw new Error('Unknown token');
    return { uid: token, name: 'Fixture' };
  }, issue, undefined, saveAvatar);
  await new Promise<void>((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', (error) => error ? reject(error) : resolve());
  });
  base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
});
afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

const valid = { size: 80, mimeType: 'image/png' } as const;
function post(path: string, body: unknown, token?: string) {
  return fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(body),
  });
}
it.each([undefined, 'invalid'])('authenticates before writing media (%s)', async (token) => {
  expect((await post('/api/v2/media/sign', valid, token)).status).toBe(401);
  expect((await post('/api/v2/posts', { caption: 'Test' }, token)).status).toBe(401);
  expect((await post('/api/v2/media/avatar', {}, token)).status).toBe(401);
  expect(issue).not.toHaveBeenCalled();
  expect(saveAvatar).not.toHaveBeenCalled();
});
it.each([{ size: 0 }, { size: 5 * 1024 * 1024 + 1 }, { mimeType: 'image/gif' }])(
  'rejects image metadata %o before signing',
  async (invalid) => {
    expect((await post('/api/v2/media/sign', { ...valid, ...invalid }, 'fixture-sign')).status).toBe(400);
    expect(issue).not.toHaveBeenCalled();
  },
);
it('issues signed upload metadata using the authenticated owner', async () => {
  const response = await post('/api/v2/media/sign', valid, 'fixture-sign');
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ uploadId, uploadUrl: 'https://example.test/staging', expiresIn: 120 });
  expect(issue).toHaveBeenCalledWith('fixture-sign', valid);
});
it('signs size, type and write-once headers with a two-minute TTL', async () => {
  const s3 = new S3Client({
    region: 'ap-southeast-1', requestChecksumCalculation: 'WHEN_REQUIRED',
    credentials: { accessKeyId: 'fixture-access-key', secretAccessKey: 'fixture-private-key' },
  });
  const { uploadUrl } = await signUpload(s3, 'fixture-bucket', 'staging/test', valid);
  const { searchParams } = new URL(uploadUrl);
  expect(searchParams.get('X-Amz-SignedHeaders')?.split(';')).toEqual(['content-length', 'content-type', 'host', 'if-none-match']);
  expect(searchParams.get('X-Amz-Expires')).toBe('120');
  s3.destroy();
});

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jZIoAAAAASUVORK5CYII=', 'base64');
function avatar(token: string, type: string, bytes: Buffer, duplicate = false) {
  const body = new FormData();
  body.append('avatar', new Blob([new Uint8Array(bytes)], { type }), 'fixture');
  if (duplicate) body.append('avatar', new Blob([new Uint8Array(bytes)], { type }), 'fixture-2');
  return fetch(base + '/api/v2/media/avatar', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body });
}
it('rejects spoofed MIME, excess bytes and extra files while keeping health available', async () => {
  expect((await avatar('fixture-spoof', 'image/jpeg', png)).status).toBe(415);
  expect((await avatar('fixture-large', 'image/png', Buffer.alloc(5 * 1024 * 1024 + 1))).status).toBe(413);
  expect((await avatar('fixture-extra', 'image/png', png, true)).status).toBe(400);
  expect(saveAvatar).not.toHaveBeenCalled();
  expect((await fetch(base + '/api/health')).status).toBe(200);
});
it('accepts a small PNG after magic-byte validation', async () => {
  expect((await avatar('fixture-valid', 'image/png', png)).status).toBe(201);
  expect(saveAvatar).toHaveBeenCalledWith(png, 'image/png', 'png');
});
