import assert from 'node:assert/strict'
import { test } from 'node:test'

import { message } from '../../../../../src/message.ts'
import { writeSwatchTitle } from '../../../../../src/colorData/swatch/title/write.ts'

const {
  page: { row: text },
} = message

await test('a swatch without a color of its own says why', () => {
  assert.equal(writeSwatchTitle('unset', ''), text.swatch.unset)
  assert.equal(writeSwatchTitle('default', ''), text.swatch.default)
  assert.equal(writeSwatchTitle('invalid', ''), text.swatch.invalid)
})

await test('an opaque color speaks for itself', () => {
  assert.equal(writeSwatchTitle('set', 'ff'), '')
})

await Promise.all(
  [
    { alpha: '00', percent: 0 },
    { alpha: '80', percent: 50 },
    { alpha: 'cc', percent: 80 },
    { alpha: 'fe', percent: 99 },
  ].map(async ({ alpha, percent }) => {
    await test(`opacity ${alpha} is ${String(percent)}%`, () => {
      const title = writeSwatchTitle('set', alpha)
      assert.equal(title, text.swatch.transparent(percent))
    })
  })
)
