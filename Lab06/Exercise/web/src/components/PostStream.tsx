import { useState } from 'react';
import type { Post, PostProps } from '../types/post';

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});

function PostCard({ post }: PostProps) {
  const [liked, setLiked] = useState(false);
  const [verified, setVerified] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  async function share() {
    const url = new URL(window.location.href);
    url.hash = 'post-' + post._id;
    try {
      await navigator.clipboard.writeText(url.href);
      setShareStatus('Đã sao chép liên kết.');
    } catch {
      setShareStatus('Không thể sao chép liên kết.');
    }
  }

  return <article className="card post" id={'post-' + post._id}>
    <header><h3>{post.username}</h3><time dateTime={post.createdAt}>{dateFormat.format(new Date(post.createdAt))}</time></header>
    <p>{post.caption}</p>
    {post.mediaUrl && <a href={post.mediaUrl}><img loading="lazy" src={post.mediaUrl} alt={'Ảnh bằng chứng do ' + post.username + ' đăng'} /></a>}
    <div className="post-actions">
      <button type="button" aria-pressed={liked} onClick={() => setLiked(!liked)}>Thích</button>
      <button type="button" aria-pressed={verified} onClick={() => setVerified(!verified)}>Xác minh (mô phỏng)</button>
      <button type="button" onClick={() => void share()}>Chia sẻ</button>
    </div>
    <p className="share-status" role="status">{shareStatus}</p>
  </article>;
}

export function PostStream({ posts, status = 'ready' }: { posts: Post[]; status?: 'loading' | 'error' | 'ready' }) {
  return <section aria-labelledby="posts-title">
    <h2 id="posts-title">Bài đăng gần đây</h2>
    {status === 'loading' && <p role="status">Đang tải bài đăng…</p>}
    {status === 'error' && <p role="alert">Không thể tải bảng tin.</p>}
    {status === 'ready' && !posts.length && <p>Chưa có bài đăng.</p>}
    <div className="stream">{posts.map((post) => <PostCard key={post._id} post={post} />)}</div>
  </section>;
}
