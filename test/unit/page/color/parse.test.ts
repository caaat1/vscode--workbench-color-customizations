import assert from 'node:assert/strict'
import { test } from 'node:test'

import { parsePageColor } from '../../../../src/page/color/parse.ts'

await test('parsePageColor reads: hex with a leading #', () => {
  assert.equal(parsePageColor('#ff0000', 'ff'), 'ff0000ff')
})

await test('parsePageColor reads: a # anywhere else is no color', () => {
  assert.equal(parsePageColor('f#00', 'ff'), undefined)
})

await test('parsePageColor reads: hex shorthand expands each digit', () => {
  assert.equal(parsePageColor('f00', 'ff'), 'ff0000ff')
})

await test('parsePageColor reads: bare 6-digit hex falls back to unsetAlpha', () => {
  assert.equal(parsePageColor('ff0000', '80'), 'ff000080')
})

await test('parsePageColor reads: rgb() classic comma syntax', () => {
  assert.equal(parsePageColor('rgb(255, 0, 0)', 'ff'), 'ff0000ff')
})

await test('parsePageColor reads: rgb() modern space/slash-alpha syntax', () => {
  assert.equal(parsePageColor('rgb(255 0 0 / 0.5)', 'ff'), 'ff000080')
})

await test('parsePageColor reads: rgb() percentage components', () => {
  assert.equal(parsePageColor('rgb(100%, 0%, 0%)', 'ff'), 'ff0000ff')
})

await test('parsePageColor reads: hsl() classic comma syntax', () => {
  assert.equal(parsePageColor('hsl(0, 100%, 50%)', 'ff'), 'ff0000ff')
})

await test('parsePageColor reads: leading-dot decimal components', () => {
  assert.equal(parsePageColor('rgba(255, 0, 0, .5)', 'ff'), 'ff000080')
})

await test('parsePageColor clamps: rgb component above 255 clamps to 255', () => {
  assert.equal(parsePageColor('rgb(999, 0, 0)', 'ff'), 'ff0000ff')
})

await test('parsePageColor clamps: alpha above 1 clamps to 1', () => {
  assert.equal(parsePageColor('rgba(255, 0, 0, 2)', 'ff'), 'ff0000ff')
})

await test('parsePageColor clamps: hue wraps rather than clamps', () => {
  assert.equal(parsePageColor('hsl(400, 50%, 50%)', 'ff'), 'bf9540ff')
})

await test('parsePageColor clamps: saturation/lightness above 100% clamp to 100%', () => {
  assert.equal(parsePageColor('hsl(0, 150%, 200%)', 'ff'), 'ffffffff')
})

await test('parsePageColor rejects: plain garbage text', () => {
  assert.equal(parsePageColor('not a color', 'ff'), undefined)
})

await test('parsePageColor rejects: rgb() with too few components', () => {
  assert.equal(parsePageColor('rgb(255, 0)', 'ff'), undefined)
})

await test('parsePageColor rejects: rgb() with too many components', () => {
  assert.equal(parsePageColor('rgb(255, 0, 0, 0, 0)', 'ff'), undefined)
})

await test('parsePageColor rejects: negative components are rejected, not clamped to 0', () => {
  assert.equal(parsePageColor('rgb(-10, 0, 0)', 'ff'), undefined)
  assert.equal(parsePageColor('rgba(255, 0, 0, -1)', 'ff'), undefined)
})

await test('parsePageColor rejects: hsl() missing its lightness component', () => {
  assert.equal(parsePageColor('hsl(0, 50%)', 'ff'), undefined)
})

await test('parsePageColor rejects: a non-numeric alpha', () => {
  assert.equal(parsePageColor('hsla(0, 50%, 50%, abc)', 'ff'), undefined)
})

await test('parsePageColor rejects: a malformed decimal with two dots', () => {
  assert.equal(parsePageColor('rgb(1..2, 0, 0)', 'ff'), undefined)
})

await test('parsePageColor reads: hwb() as CSS writes it', () => {
  assert.equal(parsePageColor('hwb(210 18% 47%)', 'ff'), '2e5b87ff')
})

await test('parsePageColor reads: hwb() with too much of both is a grey', () => {
  assert.equal(parsePageColor('hwb(210 60% 60%)', 'ff'), '808080ff')
})
