import { useId, useRef, useState, type FormEvent } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import * as z from 'zod/v4';
import { auth } from '../lib/firebase';

const loginSchema = z.object({ email: z.string().trim().pipe(z.email()), password: z.string().min(6) });
const registerSchema = loginSchema.extend({ username: z.string().trim().min(1).max(60) });

export function AuthDialog() {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [register, setRegister] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const title = register ? 'Đăng ký' : 'Đăng nhập';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth || sending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const input = (register ? registerSchema : loginSchema).safeParse(fields);
    if (!input.success) {
      setError('Kiểm tra email, mật khẩu (ít nhất 6 ký tự) và tên hiển thị khi đăng ký.');
      return;
    }
    setError('');
    setSending(true);
    try {
      const { email, password } = input.data;
      if ('username' in input.data) {
        const account = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(account.user, { displayName: String(input.data.username) });
        await account.user.getIdToken(true);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      dialog.current?.close();
    } catch {
      setError('Không thể xác thực. Hãy kiểm tra thông tin và thử lại.');
    } finally {
      setSending(false);
    }
  }

  return <>
    <button ref={trigger} type="button" onClick={() => dialog.current?.showModal()}>Đăng nhập</button>
    <dialog ref={dialog} aria-labelledby={id + '-title'} onClose={() => {
      trigger.current?.focus();
      dialog.current?.querySelector('form')?.reset();
      setError('');
      setRegister(false);
    }}>
      <h2 id={id + '-title'}>{title}</h2>
      {!auth && <p role="status">Firebase chưa được cấu hình.</p>}
      <form onSubmit={submit}>
        {register && <><label htmlFor={id + '-name'}>Tên hiển thị</label>
          <input id={id + '-name'} name="username" autoComplete="nickname" required /></>}
        <label htmlFor={id + '-email'}>Email</label>
        <input id={id + '-email'} name="email" type="email" autoComplete="username" autoFocus required />
        <label htmlFor={id + '-password'}>Mật khẩu</label>
        <input id={id + '-password'} name="password" type="password"
          autoComplete={register ? 'new-password' : 'current-password'} required />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={sending || !auth}>{title}</button>
        <button type="button" disabled={sending} onClick={() => {
          setRegister(!register);
          setError('');
        }}>{register ? 'Dùng tài khoản có sẵn' : 'Tạo tài khoản'}</button>
        <button type="button" onClick={() => dialog.current?.close()}>Đóng</button>
      </form>
    </dialog>
  </>;
}
