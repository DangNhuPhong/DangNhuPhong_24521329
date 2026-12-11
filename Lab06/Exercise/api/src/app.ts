import { fileURLToPath } from 'node:url';
import express from 'express';
import { avatarUpload, createAvatar, limitAvatar, storeAvatar } from './avatar.js';
import { ApiError } from './httpError.js';
import { createPost } from './publish.js';
import { issueUpload } from './media.js';
import { bearerGuard, verifyFirebase, type Identity } from './auth.js';
import { CreatePostSchema, SignSchema } from './contracts.js';
import { Post, serializePost } from './post.js';

export const loadPosts = async () => (
  await Post.find().sort({ createdAt: -1, _id: -1 }).limit(20).lean()
).map(serializePost);

export function createApp(listPosts = loadPosts, verify = verifyFirebase, issue = issueUpload, publish = createPost, saveAvatar = storeAvatar) {
  const app = express();
  app.disable('x-powered-by');
  const json = express.json({ limit: '16kb' });
  app.get('/api/health', (_req, res) => { res.json({ status: 'ok' }); });
  app.get('/api/v2/posts', async (_req, res) => { res.json({ items: await listPosts() }); });
  const auth = bearerGuard(verify);
  app.post('/api/v2/media/sign', auth, json, async (req, res) => {
    const input = SignSchema.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: 'Invalid image metadata' });
      return;
    }
    const user: Identity = res.locals.user;
    res.json(await issue(user.uid, input.data));
  });
  app.post('/api/v2/posts', auth, json, async (req, res) => {
    const input = CreatePostSchema.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: 'Invalid post data' });
      return;
    }
    const user: Identity = res.locals.user;
    const result = await publish(user, input.data);
    res.status(result.status).json(result.post);
  });
  app.post('/api/v2/media/avatar', auth, limitAvatar, avatarUpload, createAvatar(saveAvatar));

  if (process.env.SERVE_WEB === '1') {
    const webDist = fileURLToPath(new URL('../../web/dist/', import.meta.url));
    app.use(express.static(webDist));
  }

  const errors: express.ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) { next(error); return; }
    if (error instanceof ApiError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    const status = [400, 413].includes(error.status) ? error.status : 500;
    res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Invalid request body' });
  };
  app.use(errors);
  return app;
}
