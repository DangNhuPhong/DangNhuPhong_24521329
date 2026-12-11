import { AuthProvider } from './auth/AuthProvider';
import { AccountControls } from './auth/AccountControls';
import { useAuth } from './auth/context';
import { AvatarUploadForm } from './components/AvatarUploadForm';
import { EvidenceUploadForm } from './components/EvidenceUploadForm';
import { StoriesStrip } from './components/StoriesStrip';
import { PostStream } from './components/PostStream';
import { stories } from './fixtures/feed';
import { mergePosts } from './hooks/mergePosts';
import { usePusherDelta } from './hooks/usePusherDelta';
import type { Post } from './types/post';

function Feed() {
  const { posts, setPosts, status } = usePusherDelta();
  const { user } = useAuth();
  function addPost(post: Post) {
    setPosts((current) => mergePosts(current, [post]));
  }
  return <main className="shell">
    <header className="page-header"><h1>Bảng tin bằng chứng</h1><AccountControls /></header>
    <StoriesStrip stories={stories} />
    <div className="feed">
      <div className="compose stream">
        <EvidenceUploadForm key={user?.uid ?? 'signed-out'} onPost={addPost} />
        {user && <AvatarUploadForm key={user.uid} />}
      </div>
      <PostStream posts={posts} status={status} />
    </div>
  </main>;
}

export default function App() {
  return <AuthProvider><Feed /></AuthProvider>;
}
