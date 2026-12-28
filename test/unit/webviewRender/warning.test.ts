import assert from 'node:assert/strict'
import { test } from 'node:test'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

import { message, paletteCommand } from '../../../src/message.ts'
import { renderWarningHtml } from '../../../src/webviewRender/warning.ts'

await test('renderWarningHtml: the palette and its command are marked', () => {
  const html = renderWarningHtml(message.warning.paletteReadOnly(palettePath))
  for (const literal of [palettePath, paletteCommand]) {
    assert.ok(html.includes(`<code class="literal">${literal}</code>`))
  }
})

await test('renderWarningHtml: a warning without either is only escaped', () => {
  assert.equal(renderWarningHtml('a < b'), '<p class="warning">a &lt; b</p>')
})
