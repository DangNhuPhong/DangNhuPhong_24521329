import 'dotenv/config';
import mongoose, { Types } from 'mongoose';
import { Post } from './post.js';

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('MONGODB_URI is required');
await mongoose.connect(uri);
try {
  for (const [suffix, username, hour] of [['01', 'Himass', '08'], ['02', 'TanVuu', '07']]) {
    const _id = new Types.ObjectId('6600000000000000000000' + suffix);
    await Post.updateOne({ _id }, { $setOnInsert: {
      username, authorUid: 'fixture-' + username, caption: 'Mô phỏng · Góc nhìn từ buổi đấu tập.',
      mediaUrl: null, createdAt: new Date('2026-12-01T' + hour + ':00:00.000Z'),
    } }, { upsert: true, timestamps: false });
  }
} finally {
  await mongoose.disconnect();
}
