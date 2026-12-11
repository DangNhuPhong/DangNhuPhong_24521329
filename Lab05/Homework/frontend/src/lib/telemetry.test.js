import test from 'node:test'
import assert from 'node:assert/strict'
import { getBadgeState, sampleIndex } from './telemetry.js'

test('FPS badge boundaries', () => {
  assert.deepEqual([54.9, 55, 59.39, 59.4, 60].map(getBadgeState),
    ['DESYNC', 'MARGINAL', 'MARGINAL', 'NOMINAL', 'NOMINAL'])
})

test('HUD uses the most recent sample at or before the playhead', () => {
  const samples = [{ atMs: 100 }, { atMs: 800 }, { atMs: 900 }]
  assert.deepEqual([0, 100, 799, 800, 950].map((time) => sampleIndex(samples, time)), [-1, 0, 0, 1, 2])
  assert.equal(sampleIndex([], 500), -1)
})
