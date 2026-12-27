import { expect, test } from '@playwright/test'

import { FixturePage } from '../fixture/page.ts'

const footerGap = 1
const leastHeight = 60

test('the footer stands at the bottom of a short page', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.search('zzz-no-such-color-zzz')
  const { height, y: top } = await fixture.readBox('.services')
  const viewport = page.viewportSize()
  expect(Math.abs((viewport?.height ?? 0) - top - height)).toBeLessThan(
    footerGap
  )
  expect(fixture.errorList).toEqual([])
})

test('the list ends where the footer begins', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const masthead = await fixture.readBox('.page')
  const content = await fixture.readBox('.content')
  const footer = await fixture.readBox('.services')
  expect(content.y).toBeCloseTo(masthead.y + masthead.height)
  expect(content.y + content.height).toBeCloseTo(footer.y)
  expect(fixture.errorList).toEqual([])
})

test('a very low window keeps some of the list', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.setViewportSize({ height: 200, width: 480 })
  const { height } = await fixture.readBox('.content')
  expect(height).toBeGreaterThan(leastHeight)
  expect(fixture.errorList).toEqual([])
})

for (const name of ['settings', 'menu']) {
  test(`a click on the ${name} button opens it while a row is open`, async ({
    page,
  }) => {
    const fixture = await FixturePage.open(page)
    await fixture.search('statusBar.background')
    await fixture.findField('statusBar.background').click()
    const before = await fixture.readBox('.services')
    await page.locator(`#${name}-button`).click()
    await expect(page.locator(`#${name}-dropdown`)).not.toHaveClass(/hidden/v)
    expect(await fixture.readBox('.services')).toEqual(before)
    expect(fixture.errorList).toEqual([])
  })
}
