import { createApp } from './app.js';

const demo = [
  { _id: 'demo-himass', authorUid: 'fixture-himass', username: 'Himass',
    caption: 'Mô phỏng · Phòng thủ thành công ở vòng cuối.',
    mediaUrl: null, createdAt: '2026-12-01T08:00:00.000Z' },
  { _id: 'demo-tanvuu', authorUid: 'fixture-tanvuu', username: 'TanVuu',
    caption: 'Mô phỏng · Góc nhìn từ buổi đấu tập.',
    mediaUrl: null, createdAt: '2026-12-01T07:00:00.000Z' },
];
const app = createApp(async () => demo, async () => { throw new Error('Authentication disabled for fixture'); });
const port = Number(process.env.PORT || 3006);
const host = process.env.PORT ? '0.0.0.0' : '127.0.0.1';
app.listen(port, host, () => console.log(`Lab 06 fixture ready on ${host}:${port}`));
