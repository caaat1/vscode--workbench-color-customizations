import { expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'

const shortKey = 'statusBar.background'
const longKey = 'statusBar.debuggingBackground'
const wide = { height: 640, width: 900 }

function writeSwatch(fullKey: string): string {
  return `li:has(> .leaf-value > [data-full-key="${fullKey}"]) .swatch`
}

test('the swatches of a list stand in one column', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.setViewportSize(wide)
  await fixture.expandAll()
  const swatch = await fixture.readBox(writeSwatch(shortKey))
  const other = await fixture.readBox(writeSwatch(longKey))
  expect(swatch.x).toBe(other.x)
  expect(fixture.errorList).toEqual([])
})

test('swatch and value follow the name', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.setViewportSize(wide)
  await fixture.expandAll()
  const swatch = await fixture.readBox(writeSwatch(shortKey))
  const row = fixture.findRow(shortKey)
  const name = await row.locator('.entry-name').boundingBox()
  const field = await fixture.findField(shortKey).boundingBox()
  expect(name?.x).toBeLessThan(swatch.x)
  expect(field?.x).toBeGreaterThan(swatch.x)
  expect(fixture.errorList).toEqual([])
})

test('a narrow panel puts the value below the name', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const swatch = await fixture.readBox(writeSwatch(shortKey))
  const row = fixture.findRow(shortKey)
  const name = await row.locator('.entry-name').boundingBox()
  expect(name?.y).toBeLessThan(swatch.y)
  expect(fixture.errorList).toEqual([])
})

test('a click on the swatch opens the sliders', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const slider = fixture.findRow(shortKey).locator('.sliders')
  await expect(slider).toBeHidden()
  await page.locator(writeSwatch(shortKey)).click()
  await expect(slider).toBeVisible()
  await page.locator('#search-input').click()
  await expect(slider).toBeHidden()
  expect(await fixture.readPosted()).toEqual([])
  expect(fixture.errorList).toEqual([])
})

test('a hex value keeps its # and fits its field', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField('aPrimaryColor')
  await field.fill('ddeeaacc')
  await page.locator('#search-input').click()
  await expect(field).toHaveValue('#ddeeaacc')
  const overflow = await field.evaluate(
    (element) => element.scrollWidth - element.clientWidth
  )
  expect(overflow).toBeLessThanOrEqual(0)
  expect(fixture.errorList).toEqual([])
})
