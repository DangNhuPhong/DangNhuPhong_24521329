import test from 'node:test'
import assert from 'node:assert/strict'
import { compareTimeline } from './timeline.js'

test('date-only publication and relative clip do not generate a time difference', () => {
  assert.equal(compareTimeline({ publishedDate: '2026-09-23', precision: 'day' },
    { capturedAt: null, precision: 'relative' }).deltaMs, null)
})

test('absolute timestamps with equal precision preserve the signed difference', () => {
  assert.equal(compareTimeline({ publishedAt: '2026-09-23T00:00:10Z', precision: 'second' },
    { capturedAt: '2026-09-23T07:00:00+07:00', precision: 'second' }).deltaMs, -10000)
})
