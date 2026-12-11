import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AuthDialog } from './AuthDialog';
import { useAuth } from './context';

export function AccountControls() {
  const { user, loading } = useAuth();
  const [failed, setFailed] = useState(false);
  if (loading) return <p role="status">Đang kiểm tra phiên đăng nhập…</p>;
  return <>
    {!user ? <AuthDialog /> : <button type="button" onClick={() => {
      if (auth) void signOut(auth).catch(() => setFailed(true));
    }}>Đăng xuất</button>}
    {failed && <p role="alert">Không thể đăng xuất.</p>}
  </>;
}
