import { expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'

const band = 'rgb(42, 45, 46)'
const none = 'rgba(0, 0, 0, 0)'

test('the row under the mouse has a band, at full strength', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await page.evaluate((color) => {
    globalThis.document.documentElement.style.setProperty(
      '--vscode-list-hoverBackground',
      color
    )
  }, band)
  const unset = fixture.findRow('aSecondaryColor')
  await expect(unset).toHaveCSS('background-color', none)
  await unset.hover()
  await expect(unset).toHaveCSS('background-color', band)
  await expect(unset).toHaveCSS('opacity', '1')
  await expect(unset.locator('.leaf-head')).toHaveCSS('opacity', '0.5')
})
