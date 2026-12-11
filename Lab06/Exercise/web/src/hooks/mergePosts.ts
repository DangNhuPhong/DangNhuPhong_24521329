import type { Post } from '../types/post';

export function mergePosts(current: Post[], incoming: Post[]) {
  const byId = new Map(current.map((post) => [post._id, post]));
  for (const post of incoming) {
    if (!byId.has(post._id)) byId.set(post._id, post);
  }
  return [...byId.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt) || b._id.localeCompare(a._id),
  );
}
