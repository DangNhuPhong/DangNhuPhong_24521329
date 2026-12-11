import { useEffect, useState } from 'react';
import { AuthProvider } from './auth/AuthProvider';
import { AccountControls } from './auth/AccountControls';
import { EvidenceUploadForm, type Draft } from './components/EvidenceUploadForm';
import { StoriesStrip } from './components/StoriesStrip';
import { PostStream } from './components/PostStream';
import { stories } from './fixtures/feed';

import { FeedSchema, type Post } from './types/post';
import { request } from './lib/request';

function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    const controller = new AbortController();
    void request('/api/v2/posts', FeedSchema, { signal: controller.signal }).then(({ items }) => {
      if (controller.signal.aborted) return;
      setPosts(items);
      setStatus('ready');
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('error');
    });
    return () => controller.abort();
  }, []);
  function addPost(draft: Draft) {
    setPosts((current) => [{
      _id: crypto.randomUUID(), authorUid: 'fixture-local', username: 'Mô phỏng',
      caption: draft.caption, mediaUrl: null, createdAt: new Date().toISOString(),
    }, ...current]);
  }
  return <main className="shell">
    <header className="page-header"><h1>Bảng tin bằng chứng</h1><AccountControls /></header>
    <StoriesStrip stories={stories} />
    <div className="feed"><EvidenceUploadForm onPost={addPost} /><PostStream posts={posts} status={status} /></div>
  </main>;
}

export default function App() {
  return <AuthProvider><Feed /></AuthProvider>;
}
