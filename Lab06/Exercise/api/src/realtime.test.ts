import { Types } from 'mongoose';
import Pusher from 'pusher';
import { afterEach, expect, it, vi } from 'vitest';
import { Post } from './post.js';
import { startRealtime } from './realtime.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});
it('publishes inserted documents from the cursor next API and closes it on shutdown', async () => {
  for (const name of ['PUSHER_APP_ID', 'PUSHER_KEY', 'PUSHER_SECRET', 'PUSHER_CLUSTER']) {
    vi.stubEnv(name, 'fixture');
  }
  const doc = {
    _id: new Types.ObjectId(), caption: 'Fixture', authorUid: 'owner',
    username: 'Fixture owner', mediaUrl: null, createdAt: new Date('2026-12-01T00:00:00.000Z'),
  };
  let closePending: () => void = () => {};
  const next = vi.fn()
    .mockResolvedValueOnce({ operationType: 'insert', _id: { fixture: 'token' }, fullDocument: doc })
    .mockImplementation(() => new Promise((resolve) => { closePending = () => resolve(null); }));
  const close = vi.fn(async () => closePending());
  vi.spyOn(Post, 'watch').mockReturnValue({ next, close } as unknown as ReturnType<typeof Post.watch>);
  const trigger = vi.spyOn(Pusher.prototype, 'trigger')
    .mockResolvedValue({} as Awaited<ReturnType<Pusher['trigger']>>);

  const stop = startRealtime();
  try {
    await vi.waitFor(() => expect(trigger).toHaveBeenCalledExactlyOnceWith('posts', 'inserted', {
      ...doc, _id: doc._id.toString(), createdAt: doc.createdAt.toISOString(),
    }));
  } finally {
    await stop();
  }
  expect(next).toHaveBeenCalledTimes(2);
  expect(close).toHaveBeenCalled();
});
