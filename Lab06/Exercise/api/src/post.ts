import { Schema, model, type Types } from 'mongoose';

const postSchema = new Schema({
  authorUid: { type: String, required: true },
  username: { type: String, required: true },
  caption: { type: String, required: true, maxlength: 500 },
  mediaUploadId: String,
  mediaUrl: { type: String, default: null },
}, { timestamps: true });
postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ mediaUploadId: 1 }, {
  unique: true,
  partialFilterExpression: { mediaUploadId: { $exists: true } },
});
export const Post = model('Post', postSchema);

interface StoredPost {
  _id: Types.ObjectId;
  authorUid: string;
  username: string;
  caption: string;
  mediaUrl?: string | null;
  createdAt: Date;
}
export function serializePost(post: StoredPost) {
  return {
    _id: post._id.toString(), authorUid: post.authorUid, username: post.username,
    caption: post.caption, mediaUrl: post.mediaUrl ?? null, createdAt: post.createdAt.toISOString(),
  };
}
