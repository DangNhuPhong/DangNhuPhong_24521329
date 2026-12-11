import { expect, it } from 'vitest';
import { samplePosts } from '../fixtures/feed';
import { mergePosts } from './mergePosts';

const [latest, older] = samplePosts;
it('deduplicates the POST response and repeated deltas in either order', () => {
  const response = { ...latest };
  expect(mergePosts([response], [latest, latest])).toEqual([latest]);
  expect(mergePosts([latest], [response])).toEqual([latest]);
});
it('keeps deltas received before the snapshot and sorts tied timestamps by ID', () => {
  const tied = { ...latest, _id: 'zzz' };
  expect(mergePosts([tied], [older, latest])).toEqual([tied, latest, older]);
});
