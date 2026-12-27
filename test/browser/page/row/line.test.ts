import { type Locator, type Page, expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

type LinePage = Readonly<{
  mouse: Readonly<Pick<Page['mouse'], 'down' | 'move' | 'up'>>
  waitForTimeout: Page['waitForTimeout']
}>
type LineTarget = Readonly<
  Pick<Locator, 'boundingBox' | 'scrollIntoViewIfNeeded'>
>
type LineRange = Readonly<{ from: number; to: number }>

const fullKey = 'statusBar.background'
const lowerKey = 'statusBar.foreground'
const stepCount = 5
const nearStart = 0.02
const nearEnd = 0.98

async function drag(
  page: LinePage,
  target: LineTarget,
  { from, to }: LineRange
): Promise<undefined> {
  await target.scrollIntoViewIfNeeded()
  await page.waitForTimeout(fixtureSettleMs.letterJumpRebuild)
  const { mouse } = page
  const box = await target.boundingBox()
  const { height = 0, width = 0, x: left = 0, y: top = 0 } = box ?? {}
  await mouse.move(left + width * from, top + height / 2)
  await mouse.down()
  if (from !== to) {
    await mouse.move(left + width * to, top + height / 2, { steps: stepCount })
  }
  await mouse.up()
}

for (const { at, name } of [
  { at: 0.1, name: 'the name' },
  { at: 0.7, name: 'the empty part' },
]) {
  test(`a click on ${name} of a line opens it`, async ({ page }) => {
    const fixture = await FixturePage.open(page)
    await fixture.expandAll()
    const row = fixture.findRow(fullKey)
    await drag(page, row, { from: at, to: at })
    await expect(fixture.findField(fullKey)).toBeFocused()
    await expect(row.locator('.sliders')).toBeVisible()
    await page.keyboard.press('Backspace')
    await expect(fixture.findField(fullKey)).toHaveValue(/^#[\da-f]{7}$/v)
    expect(fixture.errorList).toEqual([])
  })
}

test('a click between the sliders leaves nothing', async ({ page }) => {
  const fixture = await FixturePage.open(page, { commitMode: 'onBlurOrEnter' })
  await fixture.expandAll()
  await fixture.findField(fullKey).fill('112233ff')
  await page.waitForTimeout(fixtureSettleMs.disclosure)
  const slider = fixture.findRow(fullKey).locator('.sliders')
  await drag(page, slider, { from: nearStart, to: nearStart })
  await page.waitForTimeout(fixtureSettleMs.disclosure)
  await expect(slider).toBeVisible()
  await expect(fixture.findField(fullKey)).toHaveValue('112233ff')
  expect(await fixture.readPosted()).toEqual([])
})

test('a name can be selected without opening its line', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const row = fixture.findRow(fullKey)
  await drag(page, row.locator('.entry-name'), {
    from: nearStart,
    to: nearEnd,
  })
  await page.waitForTimeout(fixtureSettleMs.disclosure)
  await expect(row.locator('.sliders')).toBeHidden()
  const selected = await page.evaluate(() => String(globalThis.getSelection()))
  expect(selected).toContain('ackgroun')
})

test('a click on another line moves on to it', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.findField(fullKey).click()
  await page.keyboard.press('Control+A')
  await fixture.findRow(lowerKey).locator('.entry-name').click()
  await expect(fixture.findField(lowerKey)).toBeFocused()
  await expect(fixture.findRow(lowerKey).locator('.sliders')).toBeVisible()
  await expect(fixture.findRow(fullKey).locator('.sliders')).toBeHidden()
})
