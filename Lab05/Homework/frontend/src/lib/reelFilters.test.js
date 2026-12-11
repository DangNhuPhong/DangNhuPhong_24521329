import test from 'node:test'
import assert from 'node:assert/strict'
import { selectReels } from './reelFilters.js'

const items = [
  { player: 'A', stage: 'X' }, { player: 'B', stage: 'X' }, { player: 'A', stage: 'Y' },
]
test('intersection, clamped page, and empty result', () => {
  assert.deepEqual(selectReels(items, { player: 'A', stage: 'Y', page: 1 }, 2).visible, [items[2]])
  assert.deepEqual(selectReels(items, { player: 'all', stage: 'all', page: 9 }, 2), {
    visible: [items[2]], currentPage: 2, pageCount: 2,
  })
  assert.deepEqual(selectReels(items, { player: 'B', stage: 'Y', page: 1 }, 2).visible, [])
})
