export function selectReels(reels, { player, stage, page }, pageSize) {
  const matching = reels.filter((reel) =>
    (player === 'all' || reel.player === player) &&
    (stage === 'all' || reel.stage === stage))
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  return { visible: matching.slice(start, start + pageSize), pageCount, currentPage }
}
