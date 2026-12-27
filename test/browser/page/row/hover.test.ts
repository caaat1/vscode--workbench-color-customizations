import { type Page, expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'

const band = 'rgb(42, 45, 46)'
const none = 'rgba(0, 0, 0, 0)'

async function paintBand(
  page: Readonly<Pick<Page, 'evaluate'>>
): Promise<undefined> {
  await page.evaluate((color) => {
    globalThis.document.documentElement.style.setProperty(
      '--vscode-list-hoverBackground',
      color
    )
  }, band)
}

test('the row under the mouse has a band, at full strength', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await paintBand(page)
  const unset = fixture.findRow('aSecondaryColor')
  await expect(unset).toHaveCSS('background-color', none)
  await unset.hover()
  await expect(unset).toHaveCSS('background-color', band)
  await expect(unset).toHaveCSS('opacity', '1')
  await expect(unset.locator('.leaf-head')).toHaveCSS('opacity', '0.5')
})

for (const { fullKey, kind } of [
  { fullKey: 'zPrimaryColor', kind: 'letter-group' },
  { fullKey: 'editorOverviewRuler.errorForeground', kind: 'branch-details' },
]) {
  test(`the ${kind} line under the mouse has the same band`, async ({
    page,
  }) => {
    const fixture = await FixturePage.open(page)
    await fixture.expandAll()
    await paintBand(page)
    const line = page.locator(
      `.${kind}:has(input[data-full-key="${fullKey}"]) > summary`
    )
    await expect(line).toHaveCSS('background-color', none)
    await line.hover()
    await expect(line).toHaveCSS('background-color', band)
    await expect(line).toHaveCSS('opacity', '1')
  })
}
