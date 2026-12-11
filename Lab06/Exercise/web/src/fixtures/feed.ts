import type { Post, StoryProps } from '../types/post';

export const stories: StoryProps[] = [
  { id: 'himass', player: 'Himass', title: 'Pha phòng thủ cuối vòng' },
  { id: 'tanvuu', player: 'TanVuu', title: 'Góc nhìn từ vòng đấu tập' },
];
export const samplePosts: Post[] = [
  { _id: 'demo-himass', authorUid: 'fixture-himass', username: 'Himass',
    caption: 'Mô phỏng · Phòng thủ thành công ở vòng cuối. Đã đánh dấu thời điểm cần xem lại.',
    mediaUrl: null, createdAt: '2026-12-01T08:00:00.000Z' },
  { _id: 'demo-tanvuu', authorUid: 'fixture-tanvuu', username: 'TanVuu',
    caption: 'Mô phỏng · Tổng hợp góc nhìn từ buổi đấu tập để cả đội đối chiếu.',
    mediaUrl: null, createdAt: '2026-12-01T07:00:00.000Z' },
];
