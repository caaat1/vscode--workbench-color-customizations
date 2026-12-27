import { expect, test } from '@playwright/test'

import { message } from '../../../../src/message.ts'
import { FixturePage } from '../../fixture/page.ts'

const fullKey = 'editorOverviewRuler.errorForeground'
const outside = '#search-input'
const narrow = { height: 640, width: 320 }
const {
  page: { row: text },
} = message

test('the mark and the note follow the opacity', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(fullKey)
  const row = fixture.findRow(fullKey)
  const mark = row.locator('.hint.transparent:visible')
  const note = row.locator('.opacity-note:visible')

  await test.step('nothing set, nothing wrong', async () => {
    await expect(mark).toHaveAttribute('title', text.opacity.fine)
    await field.click()
    await expect(note).toHaveCount(0)
  })
  await test.step('nearly opaque', async () => {
    await field.fill('112233fe')
    await expect(mark).toHaveAttribute('title', text.opacity.near)
    await expect(note).toHaveText(text.opacity.near)
  })
  await test.step('fully opaque', async () => {
    await row.locator('.slider.a').press('End')
    await expect(mark).toHaveAttribute('title', text.opacity.full)
    await expect(note).toHaveText(text.opacity.full)
  })
  await test.step('the mark stays when the row is left', async () => {
    await page.locator(outside).click()
    await expect(note).toHaveCount(0)
    await expect(mark).toHaveText('⚠')
  })
})

test('the default color gives no warning', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.findField(fullKey).fill('112233ff')
  const row = fixture.findRow(fullKey)
  const mark = row.locator('.hint.transparent:visible')
  await expect(mark).toHaveAttribute('title', text.opacity.full)
  await row.locator('.default-button').click()
  await expect(mark).toHaveAttribute('title', text.opacity.fine)
  expect(fixture.errorList).toEqual([])
})

test('a color typed without its alpha gives no warning', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.findField(fullKey).fill('112233')
  const mark = fixture.findRow(fullKey).locator('.hint.transparent:visible')
  await expect(mark).toHaveAttribute('title', text.opacity.fine)
})

test('every slider fits a narrow panel', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.setViewportSize(narrow)
  await fixture.expandAll()
  const key = 'editor.lineHighlight.background'
  await fixture.findField(key).click()
  const slider = fixture.findRow(key).locator('.slider.a')
  const box = await slider.boundingBox()
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThan(narrow.width)
})
