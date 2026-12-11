export function getBadgeState(fps) {
  if (fps >= 59.4) return 'NOMINAL'
  if (fps >= 55) return 'MARGINAL'
  return 'DESYNC'
}

export function sampleIndex(samples, timeMs) {
  let left = 0
  let right = samples.length
  while (left < right) {
    const middle = Math.floor((left + right) / 2)
    if (samples[middle].atMs <= timeMs) left = middle + 1
    else right = middle
  }
  return left - 1
}
