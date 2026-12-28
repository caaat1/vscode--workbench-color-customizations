import { expect, test } from '@playwright/test'

import { FixturePage } from '../fixture/page.ts'

const litColor = 'rgb(10, 20, 30)'

const selectorList = [
  '.letter-jump-button',
  '.default-button',
  '.scroll-button',
  '.toggle-all-button:not(.letter-jump-button)',
]

for (const selector of selectorList) {
  test(`the border of ${selector} lights up under the pointer`, async ({
    page,
  }) => {
    const fixture = await FixturePage.open(page)
    await fixture.expandAll()
    await page.mouse.move(0, 0)
    await fixture.setTheme('--vscode-button-secondaryForeground', litColor)
    const button = page.locator(`${selector}:visible`).first()
    await expect(button).not.toHaveCSS('border-top-color', litColor)
    await button.hover()
    await expect(button).toHaveCSS('border-top-color', litColor)
    expect(fixture.errorList).toEqual([])
  })
}
