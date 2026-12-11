import * as z from 'zod/v4';

export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1),
  caption: z.string().min(1).max(500),
  mediaUrl: z.url({ protocol: /^https?$/ }).nullable(),
  createdAt: z.iso.datetime(),
});
export const FeedSchema = z.object({ items: z.array(PostSchema) });
export type Post = z.infer<typeof PostSchema>;
export interface PostProps { post: Post }
export interface StoryProps {
  id: string;
  title: string;
  player: 'Himass' | 'TanVuu';
  sourceUrl?: string;
}
