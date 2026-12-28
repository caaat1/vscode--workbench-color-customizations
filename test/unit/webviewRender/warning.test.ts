import assert from 'node:assert/strict'
import { test } from 'node:test'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

import { message } from '../../../src/message.ts'
import { renderWarningHtml } from '../../../src/webviewRender/warning.ts'

await test('renderWarningHtml: the path of the palette is marked', () => {
  const html = renderWarningHtml(message.warning.paletteReadOnly(palettePath))
  assert.ok(html.includes(`<code class="path">${palettePath}</code>`))
})

await test('renderWarningHtml: a warning without a path is only escaped', () => {
  assert.equal(renderWarningHtml('a < b'), '<p class="warning">a &lt; b</p>')
})
