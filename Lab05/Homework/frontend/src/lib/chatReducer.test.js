import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeMessages } from './chatReducer.js'

test('history and POST do not duplicate or replace newer events and cannot cross rooms', () => {
  const newer = { _id: 'b', createdAt: '2026-12-11T07:00:00.100Z', roomId: 'A' }
  const older = { _id: 'a', createdAt: '2026-12-11T07:00:00.000Z', roomId: 'A' }
  const other = { ...older, roomId: 'B' }
  const state = mergeMessages({}, { type: 'merge', roomId: 'A', items: [newer] })
  const merged = mergeMessages(state, { type: 'merge', roomId: 'A', items: [newer, older, other] })
  assert.deepEqual(merged, { A: [older, newer] })
  assert.deepEqual(mergeMessages(merged, { type: 'merge', roomId: 'B', items: [other] }),
    { A: [older, newer], B: [other] })
})
