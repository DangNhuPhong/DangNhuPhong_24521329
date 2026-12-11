import Pusher from 'pusher';
import { setTimeout as delay } from 'node:timers/promises';
import { Post, serializePost } from './post.js';

export function startRealtime() {
  const { PUSHER_APP_ID: appId, PUSHER_KEY: key, PUSHER_SECRET: secret, PUSHER_CLUSTER: cluster } = process.env;
  if (!appId || !key || !secret || !cluster) return async () => {};
  const pusher = new Pusher({ appId, key, secret, cluster, useTLS: true });
  const stop = new AbortController();
  const open = (resumeAfter?: unknown) => Post.watch(
    [{ $match: { operationType: 'insert' } }],
    resumeAfter ? { resumeAfter } : undefined,
  );
  let stream: ReturnType<typeof open> | undefined;
  let resumeAfter: unknown;
  let backoff = 1_000;

  const worker = (async () => {
    while (!stop.signal.aborted) {
      try {
        stream = open(resumeAfter);
        for await (const change of stream) {
          if (stop.signal.aborted) break;
          if (change.operationType !== 'insert') continue;
          await pusher.trigger('posts', 'inserted', serializePost(change.fullDocument));
          resumeAfter = change._id;
          backoff = 1_000;
        }
      } catch {
        if (!stop.signal.aborted) console.error('Realtime stream or publish failed; retrying');
      } finally {
        await stream?.close().catch(() => undefined);
      }
      await delay(backoff, undefined, { signal: stop.signal }).catch(() => undefined);
      backoff = Math.min(backoff * 2, 30_000);
    }
  })();
  return async () => {
    stop.abort();
    await stream?.close().catch(() => undefined);
    await worker;
  };
}
