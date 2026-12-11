import { useId, type FormEvent } from 'react';

export interface Draft { caption: string; file: File | null }

export function EvidenceUploadForm({ onPost }: { onPost: (draft: Draft) => void }) {
  const id = useId();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get('media');
    const caption = String(data.get('caption') ?? '').trim();
    if (!caption) return;
    onPost({ caption, file: file instanceof File && file.name ? file : null });
    form.reset();
  }

  return <form className="card compose" onSubmit={submit}>
    <h2>Đăng bằng chứng</h2>
    <label htmlFor={id + '-caption'}>Chú thích</label>
    <textarea id={id + '-caption'} name="caption" maxLength={500} rows={3} required />
    <label htmlFor={id + '-media'}>Ảnh bằng chứng</label>
    <input id={id + '-media'} name="media" type="file" accept="image/jpeg,image/png,image/webp" />
    <button className="primary" type="submit">Đăng bài</button>
  </form>;
}
