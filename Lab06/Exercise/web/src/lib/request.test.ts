import { afterEach, expect, it, vi } from 'vitest';
import { FeedSchema } from '../types/post';
import { request } from './request';

afterEach(() => vi.unstubAllGlobals());
it.each([401, 500])('handles HTTP %s', async (status) => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status })));
  await expect(request('/api/v2/posts', FeedSchema)).rejects.toThrow('HTTP ' + status);
});
it('rejects invalid successful JSON', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ items: [null] })));
  await expect(request('/api/v2/posts', FeedSchema)).rejects.toThrow();
});
it('passes through cancellation', async () => {
  const controller = new AbortController();
  vi.stubGlobal('fetch', vi.fn(async (_, options: RequestInit) => options.signal?.throwIfAborted()));
  controller.abort();
  await expect(request('/api/v2/posts', FeedSchema, { signal: controller.signal }))
    .rejects.toMatchObject({ name: 'AbortError' });
});
