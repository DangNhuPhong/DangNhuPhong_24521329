import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '../auth/context';
import { finalizePost, imageAccept, putFile, signFile, validImage, type Publication } from '../lib/media';
import type { Post } from '../types/post';

interface Draft { caption: string; file: File | null }
type Stage = 'sign' | 'put' | 'post';
const errors: Record<Stage, string> = {
  sign: 'Không thể lấy liên kết tải ảnh.',
  put: 'Tải ảnh thất bại. Kiểm tra kết nối hoặc cấu hình CORS.',
  post: 'Chưa nhận được xác nhận đăng bài. Yêu cầu có thể đã đến máy chủ.',
};

export function EvidenceUploadForm({ onPost }: { onPost: (post: Post) => void }) {
  const id = useId();
  const { user } = useAuth();
  const form = useRef<HTMLFormElement>(null);
  const active = useRef<AbortController | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState<Publication | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  async function publish(draft: Draft, existing?: Publication) {
    if (active.current) return;
    setError('');
    if (!user) {
      setError('Đăng nhập để đăng bằng chứng.');
      return;
    }
    if (!draft.caption || draft.caption.length > 500) {
      setError('Nhập chú thích từ 1 đến 500 ký tự.');
      return;
    }
    if (draft.file && !validImage(draft.file)) {
      setError('Chọn ảnh JPEG, PNG hoặc WebP từ 1 byte đến 5 MiB.');
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    let current: Stage = draft.file ? 'sign' : 'post';
    setStage(current);
    setRetry(null);
    setProgress(0);
    let publication = existing ?? { caption: draft.caption };
    try {
      if (draft.file) {
        const signed = await signFile(draft.file, await user.getIdToken(), signal);
        current = 'put';
        setStage(current);
        await putFile(signed.uploadUrl, draft.file, setProgress, signal);
        publication = { caption: draft.caption, uploadId: signed.uploadId };
      }
      current = 'post';
      setStage(current);
      const post = await finalizePost(publication, await user.getIdToken(), signal);
      signal.throwIfAborted();
      onPost(post);
      form.current?.reset();
    } catch {
      if (current === 'post' && publication.uploadId) setRetry(publication);
      setError(signal.aborted
        ? current === 'post' ? 'Đã hủy chờ phản hồi. Yêu cầu có thể đã đến máy chủ.' : 'Đã hủy tải ảnh.'
        : errors[current]);
    } finally {
      active.current = null;
      setStage(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get('media');
    void publish({ caption: String(data.get('caption') ?? '').trim(), file: file instanceof File && file.name ? file : null });
  }

  return <form ref={form} className="card compose" onSubmit={submit}>
    <h2>Đăng bằng chứng</h2>
    <label htmlFor={id + '-caption'}>Chú thích</label>
    <textarea id={id + '-caption'} name="caption" maxLength={500} rows={3} required disabled={!!stage} />
    <label htmlFor={id + '-media'}>Ảnh bằng chứng</label>
    <input id={id + '-media'} name="media" type="file" accept={imageAccept} disabled={!!stage} />
    {stage === 'put' && <progress max={100} value={progress} aria-label="Tiến độ tải ảnh" />}
    {stage === 'sign' && <p role="status">Đang lấy liên kết tải ảnh…</p>}
    {stage === 'post' && <p role="status">Đang đăng bài…</p>}
    {error && <p role="alert">{error}</p>}
    <button className="primary" type="submit" disabled={!!stage}>Đăng bài</button>
    {stage && <button type="button" onClick={() => active.current?.abort()}>Hủy</button>}
    {retry && <button type="button" onClick={() => void publish({ caption: retry.caption, file: null }, retry)}>Thử đăng lại ảnh đã tải</button>}
  </form>;
}
