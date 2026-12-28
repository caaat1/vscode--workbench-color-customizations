import { expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

const mastheadBar = '#letter-jump-buttons'
const footerBar = '#footer-letter-jump-buttons'
const litColor = 'rgb(10, 20, 30)'
const dimmedColor = 'color(srgb 0.0392157 0.0784314 0.117647 / 0.5)'

test('the letter bar keeps its height as its buttons come and go', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const { height } = await fixture.readBox(mastheadBar)
  expect(height).toBeGreaterThan(0)
  const footer = await fixture.readBox(footerBar)
  expect(footer.height).toBeGreaterThan(0)

  await fixture.scrollTo(await fixture.readHeight())
  const scrolled = await fixture.readBox(mastheadBar)
  expect(scrolled.height).toBeGreaterThanOrEqual(height - 1)
  expect(fixture.errorList).toEqual([])
})

test('a letter button scrolls to its letter', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.scrollTo(await fixture.readHeight())
  const first = page.locator(`${mastheadBar} .letter-jump-button`).first()
  await expect(first).toBeVisible()

  const before = await fixture.readScroll()
  await first.click()
  await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  expect(await fixture.readScroll()).toBeLessThan(before)
  expect(fixture.errorList).toEqual([])
})

for (const { bar, fullKey, top } of [
  { bar: mastheadBar, fullKey: 'dPrimaryColor', top: 600 },
  { bar: footerBar, fullKey: 'bPrimaryColor', top: 0 },
]) {
  test(`a press held in ${bar} jumps from a focused field`, async ({
    page,
  }) => {
    const fixture = await FixturePage.open(page)
    await fixture.expandAll()
    await fixture.scrollTo(top)
    await fixture.findField(fullKey).click()
    await page.waitForTimeout(fixtureSettleMs.letterJumpRebuild)
    const before = await fixture.readScroll()
    await page
      .locator(`${bar} .letter-jump-button`)
      .first()
      .click({ delay: fixtureSettleMs.letterJumpRebuild })
    await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
    expect(await fixture.readScroll()).not.toBe(before)
    expect(fixture.errorList).toEqual([])
  })
}

test('a letter button is dimmed once nothing below its letter is set', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.setTheme('--vscode-button-secondaryForeground', litColor)
  await fixture.findField('zPrimaryColor').fill('112233ff')
  await fixture.scrollTo(0)
  const button = page.locator(`${footerBar} .letter-jump-button:text-is("Z")`)
  await expect(button).toHaveCSS('color', litColor)

  await fixture
    .findRow('zPrimaryColor')
    .locator('.remove-button')
    .dispatchEvent('click')
  await expect(button).toHaveCSS('color', dimmedColor)
  expect(fixture.errorList).toEqual([])
})

test('the border of a letter button lights up under the pointer', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.setTheme('--vscode-button-secondaryForeground', litColor)
  const button = page.locator(`${footerBar} .letter-jump-button`).last()
  await expect(button).not.toHaveCSS('border-top-color', litColor)
  await button.hover()
  await expect(button).toHaveCSS('border-top-color', litColor)
  expect(fixture.errorList).toEqual([])
})
