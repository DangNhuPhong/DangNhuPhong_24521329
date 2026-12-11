import type { ZodType } from 'zod/v4';

export class HttpError extends Error {
  constructor(readonly status: number) { super('HTTP ' + status); }
}
export async function request<T>(url: string, schema: ZodType<T>, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) throw new HttpError(response.status);
  return schema.parse(await response.json());
}
