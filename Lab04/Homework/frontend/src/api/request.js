export async function request(path, options = {}) {
  const startedAt = Date.now();
  const response = await fetch(path, options);
  const body = await response.json();
  const receivedAt = Date.now();
  if (!response.ok) throw new Error(body.error ?? `HTTP ${response.status}`);
  const serverMs = Date.parse(body?.serverNow);
  return {
    data: body,
    offsetMs: Number.isFinite(serverMs)
      ? serverMs - (startedAt + receivedAt) / 2 : 0,
  };
}
