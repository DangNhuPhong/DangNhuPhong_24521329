import { expect, it } from 'vitest';
import { PostSchema } from './post';

const post = {
  _id: 'test', authorUid: 'demo', username: 'Himass', caption: 'Mô phỏng',
  mediaUrl: null, createdAt: '2026-12-01T08:00:00.000Z',
};

it('accepts a text post', () => expect(PostSchema.parse(post)).toEqual(post));

it.each([{ _id: undefined }, { mediaUrl: 'ftp://example.com/image' }, { createdAt: '2026-02-30' }])(
  'rejects invalid post data %o',
  (invalid) => expect(PostSchema.safeParse({ ...post, ...invalid }).success).toBe(false),
);
