import test from 'node:test'
import assert from 'node:assert/strict'
import { appReducer, initialState } from './appReducer.js'

test('filters reset page and selection without mutating frozen state', () => {
  const state = Object.freeze({ ...initialState, page: 3, selectedReel: 'previous' })
  for (const type of ['player', 'stage']) {
    assert.deepEqual(appReducer(state, { type, value: 'new' }), {
      ...state, [type]: 'new', page: 1, selectedReel: null,
    })
  }
  assert.equal(state.page, 3)
})
