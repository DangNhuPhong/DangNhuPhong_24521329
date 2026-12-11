import * as z from 'zod/v4';
import { request } from './request';
import { PostSchema } from '../types/post';

export const imageAccept = 'image/jpeg,image/png,image/webp';
export function validImage(file: Pick<File, 'type' | 'size'>) {
  return imageAccept.split(',').includes(file.type) && file.size > 0 && file.size <= 5 * 1024 * 1024;
}
const signedSchema = z.object({
  uploadId: z.uuid(), uploadUrl: z.url({ protocol: /^https$/ }), expiresIn: z.number().int().positive(),
});

export function signFile(file: File, token: string, signal: AbortSignal) {
  return request('/api/v2/media/sign', signedSchema, {
    method: 'POST', signal, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ size: file.size, mimeType: file.type }),
  });
}

export function putFile(url: string, file: File, onProgress: (percent: number) => void, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(100 * event.loaded / event.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error('PUT HTTP ' + xhr.status));
    };
    xhr.onerror = () => reject(new Error('PUT network or CORS error'));
    xhr.ontimeout = () => reject(new Error('PUT timed out'));
    xhr.onabort = () => reject(new DOMException('Canceled', 'AbortError'));
    xhr.onloadend = () => signal.removeEventListener('abort', abort);
    xhr.open('PUT', url);
    xhr.timeout = 120_000;
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.setRequestHeader('If-None-Match', '*');
    signal.addEventListener('abort', abort, { once: true });
    xhr.send(file);
  });
}

export interface Publication { caption: string; uploadId?: string }
export function finalizePost(draft: Publication, token: string, signal: AbortSignal) {
  return request('/api/v2/posts', PostSchema, {
    method: 'POST', signal, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  });
}
