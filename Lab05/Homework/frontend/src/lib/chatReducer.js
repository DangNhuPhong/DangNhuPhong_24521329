export function mergeMessages(state, action) {
  if (action.type !== 'merge') return state
  const { roomId, items } = action
  const entries = new Map((state[roomId] ?? []).map((item) => [item._id, item]))
  for (const item of items) {
    if (item.roomId === roomId) entries.set(item._id, item)
  }
  const sorted = [...entries.values()].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id))
  return { ...state, [roomId]: sorted }
}
