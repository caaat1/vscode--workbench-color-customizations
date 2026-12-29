import { expect, test } from '@playwright/test'

import { colorModelList } from '../../../../src/colorData/model.ts'
import { FixturePage } from '../../fixture/page.ts'

const shortKey = 'statusBar.background'
const deepKey = 'editor.lineHighlight.background'
const longKey = 'statusBar.debuggingBackground'
const wide = { height: 640, width: 900 }
const widthRoundingPx = 1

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

const narrow = { height: 640, width: 360 }

async function readGap(
  row: string,
  fixture: Readonly<Pick<FixturePage, 'readBox'>>
): Promise<object> {
  const reset = await fixture.readBox(`${row} .default-button`)
  const remove = await fixture.readBox(`${row} .remove-button`)
  return {
    isBeside: remove.y < reset.y + reset.height,
    isInside: remove.x + remove.width <= narrow.width,
    left: Math.round(remove.x - reset.x),
  }
}

for (const colorModel of colorModelList) {
  test(`the remove button stays put, shown as ${colorModel}`, async ({
    page,
  }) => {
    const fixture = await FixturePage.open(page, { colorModel })
    await page.setViewportSize(narrow)
    await fixture.expandAll()
    const row = `li:has(> .leaf-value > [data-full-key="${deepKey}"])`
    const closed = await readGap(row, fixture)
    expect(closed).toMatchObject({ isBeside: true, isInside: true })
    await fixture.findField(deepKey).click()
    await expect(page.locator(`${row} .sliders`)).toBeVisible()
    expect(await readGap(row, fixture)).toEqual(closed)
  })
}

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
  expect(overflow).toBeLessThanOrEqual(widthRoundingPx)
  expect(fixture.errorList).toEqual([])
})
