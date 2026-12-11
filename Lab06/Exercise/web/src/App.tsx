import { AuthProvider } from './auth/AuthProvider';
import { AccountControls } from './auth/AccountControls';
import { EvidenceUploadForm, type Draft } from './components/EvidenceUploadForm';
import { StoriesStrip } from './components/StoriesStrip';
import { PostStream } from './components/PostStream';
import { stories } from './fixtures/feed';

import { mergePosts } from './hooks/mergePosts';
import { usePusherDelta } from './hooks/usePusherDelta';

function Feed() {
  const { posts, setPosts, status } = usePusherDelta();
  function addPost(draft: Draft) {
    setPosts((current) => mergePosts(current, [{
      _id: crypto.randomUUID(), authorUid: 'fixture-local', username: 'Mô phỏng',
      caption: draft.caption, mediaUrl: null, createdAt: new Date().toISOString(),
    }]));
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
