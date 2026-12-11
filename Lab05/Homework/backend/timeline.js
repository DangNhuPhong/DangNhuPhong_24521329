export function compareTimeline(publication, clip) {
  const units = { second: 1000, millisecond: 1 }
  const precision = publication?.precision
  const resolution = Object.hasOwn(units, precision) ? units[precision] : undefined
  const publishedAt = publication?.publishedAt && new Date(publication.publishedAt)
  const capturedAt = clip?.capturedAt && new Date(clip.capturedAt)
  if (!resolution || clip?.precision !== precision || !publishedAt || !capturedAt ||
      !Number.isFinite(+publishedAt) || !Number.isFinite(+capturedAt)) {
    return { deltaMs: null, reason: 'Cần hai mốc giờ tuyệt đối với cùng độ chính xác.' }
  }
  return {
    publishedAt: publishedAt.toISOString(),
    capturedAt: capturedAt.toISOString(),
    deltaMs: (Math.floor(+capturedAt / resolution) - Math.floor(+publishedAt / resolution)) * resolution,
    precision,
  }
}
