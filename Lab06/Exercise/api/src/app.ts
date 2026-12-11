import express from 'express';
import { Post, serializePost } from './post.js';

export const loadPosts = async () => (
  await Post.find().sort({ createdAt: -1, _id: -1 }).limit(20).lean()
).map(serializePost);

export function createApp(listPosts = loadPosts) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (_req, res) => { res.json({ status: 'ok' }); });
  app.get('/api/v2/posts', async (_req, res) => { res.json({ items: await listPosts() }); });
  const errors: express.ErrorRequestHandler = (error, _req, res, _next) => {
    const status = [400, 413].includes(error.status) ? error.status : 500;
    res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Invalid request body' });
  };
  app.use(errors);
  return app;
}
