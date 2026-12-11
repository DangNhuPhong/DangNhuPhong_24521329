import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import * as z from 'zod/v4';
import { useAuth } from '../auth/context';
import { imageAccept, validImage } from '../lib/media';
import { request } from '../lib/request';

const avatarSchema = z.object({ mediaUrl: z.url({ protocol: /^https$/ }) });

export function AvatarUploadForm() {
  const { user } = useAuth();
  const id = useId();
  const active = useRef<AbortController | null>(null);
  const [sending, setSending] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => () => active.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || active.current) return;
    const form = event.currentTarget;
    const file = new FormData(form).get('avatar');
    setError('');
    if (!(file instanceof File) || !validImage(file)) {
      setError('Chọn ảnh JPEG, PNG hoặc WebP tối đa 5 MiB.');
      return;
    }
    const body = new FormData();
    body.set('avatar', file);
    const controller = new AbortController();
    active.current = controller;
    setSending(true);
    try {
      const result = await request('/api/v2/media/avatar', avatarSchema, {
        method: 'POST', body, signal: controller.signal,
        headers: { Authorization: 'Bearer ' + await user.getIdToken() },
      });
      setUrl(result.mediaUrl);
      form.reset();
    } catch {
      if (!controller.signal.aborted) setError('Không thể tải ảnh đại diện.');
    } finally {
      active.current = null;
      setSending(false);
    }
  }

  return <form className="card" onSubmit={submit}>
    <label htmlFor={id}>Ảnh đại diện</label>
    <input id={id} name="avatar" type="file" accept={imageAccept} required disabled={sending} />
    <button type="submit" disabled={sending}>Tải ảnh đại diện</button>
    {error && <p role="alert">{error}</p>}
    {url && <p role="status"><a href={url}>Xem ảnh đại diện đã tải</a></p>}
  </form>;
}
