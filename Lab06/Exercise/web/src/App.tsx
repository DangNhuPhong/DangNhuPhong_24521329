import { useState } from 'react';
import { AuthProvider } from './auth/AuthProvider';
import { AccountControls } from './auth/AccountControls';
import { EvidenceUploadForm, type Draft } from './components/EvidenceUploadForm';
import { StoriesStrip } from './components/StoriesStrip';
import { PostStream } from './components/PostStream';
import { samplePosts, stories } from './fixtures/feed';

function Feed() {
  const [posts, setPosts] = useState(samplePosts);
  function addPost(draft: Draft) {
    setPosts((current) => [{
      _id: crypto.randomUUID(), authorUid: 'fixture-local', username: 'Mô phỏng',
      caption: draft.caption, mediaUrl: null, createdAt: new Date().toISOString(),
    }, ...current]);
  }
  return <main className="shell">
    <header className="page-header"><h1>Bảng tin bằng chứng</h1><AccountControls /></header>
    <StoriesStrip stories={stories} />
    <div className="feed"><EvidenceUploadForm onPost={addPost} /><PostStream posts={posts} /></div>
  </main>;
}

export default function App() {
  return <AuthProvider><Feed /></AuthProvider>;
}
