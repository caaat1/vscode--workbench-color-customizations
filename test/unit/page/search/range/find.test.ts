import assert from 'node:assert/strict'
import { test } from 'node:test'

import { findPageSearchRange } from '../../../../../src/page/search/range/find.ts'

const branch = { path: 'statusBar.', start: 0 }
const leaf = { path: 'statusBar.background', start: 10 }

await test('a match within one name is found there alone', () => {
  assert.deepEqual(findPageSearchRange(branch, 'bar'), { end: 9, start: 6 })
  assert.equal(findPageSearchRange(leaf, 'bar'), undefined)
  assert.deepEqual(findPageSearchRange(leaf, 'ground'), { end: 10, start: 4 })
})

await test('a match across two names is shared between them', () => {
  assert.deepEqual(findPageSearchRange(branch, 'bar.back'), {
    end: 10,
    start: 6,
  })
  assert.deepEqual(findPageSearchRange(leaf, 'bar.back'), { end: 4, start: 0 })
})

await test('a middle name is marked whole', () => {
  const middle = { path: 'editor.lineHighlight.', start: 7 }
  assert.deepEqual(findPageSearchRange(middle, 'r.linehighlight.b'), {
    end: 14,
    start: 0,
  })
})

await test('the end of a color is no start of a match', () => {
  const color = { path: 'dropdown.background', start: 9 }
  assert.equal(findPageSearchRange(color, 'dropdown'), undefined)
})

await test('a name out of the match gets no range', () => {
  assert.equal(findPageSearchRange(branch, 'editor.back'), undefined)
})
