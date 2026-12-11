import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

import { startRealtime } from './realtime.js';

import { Post } from './post.js';
import { Upload } from './media.js';

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('MONGODB_URI is required');
await mongoose.connect(uri);
await Promise.all([Post.init(), Upload.init()]);
const stopRealtime = startRealtime();
const server = createApp().listen(3006, '127.0.0.1', () => console.info('API ready on port 3006'));
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => server.close(() => void stopRealtime().finally(() => mongoose.disconnect())));
}
