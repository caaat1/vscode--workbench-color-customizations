import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mergePageSearchRange } from '../../../../../src/page/search/range/merge.ts'

await test('ranges apart are put in order', () => {
  const first = { end: 2, start: 0 }
  const second = { end: 9, start: 5 }
  assert.deepEqual(mergePageSearchRange([second, first]), [first, second])
})

await test('ranges that overlap or touch become one', () => {
  const rangeList = [
    { end: 8, start: 0 },
    { end: 4, start: 2 },
    { end: 10, start: 8 },
  ]
  assert.deepEqual(mergePageSearchRange(rangeList), [{ end: 10, start: 0 }])
})
