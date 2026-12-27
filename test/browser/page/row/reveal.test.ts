import { type Page, expect, test } from '@playwright/test'

import { colorModelList } from '../../../../src/colorData/model.ts'
import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

type RevealFixture = Readonly<
  Pick<FixturePage, 'expandAll' | 'readBox' | 'readScroll' | 'scrollTo'>
>
type RevealMouse = Readonly<Pick<Page['mouse'], 'down' | 'move' | 'up'>>
type RevealRoom = Readonly<{ above: number; below: number }>

const fullKey = 'statusBar.background'
const field = `input.rgb-input[data-full-key="${fullKey}"]`
const row = `li.leaf:has(${field})`
const gap = 8
const slack = 1

async function readRoom(fixture: RevealFixture): Promise<RevealRoom> {
  const line = await fixture.readBox(row)
  const masthead = await fixture.readBox('.page')
  const footer = await fixture.readBox('.services')
  return {
    above: line.y - masthead.y - masthead.height,
    below: footer.y - line.y - line.height,
  }
}

async function bringTo(
  fixture: RevealFixture,
  edge: keyof RevealRoom
): Promise<undefined> {
  const { above, below } = await readRoom(fixture)
  const distance = { above, below: -below }
  await fixture.scrollTo((await fixture.readScroll()) + distance[edge])
}

async function openAt(
  fixture: RevealFixture,
  edge: keyof RevealRoom
): Promise<undefined> {
  await fixture.expandAll()
  await bringTo(fixture, edge)
  await bringTo(fixture, edge)
}

async function press(
  mouse: RevealMouse,
  fixture: RevealFixture
): Promise<undefined> {
  const { height, width, x: left, y: top } = await fixture.readBox(field)
  await mouse.move(left + width / 2, top + height / 2)
  await mouse.down()
}

async function expectWhole(fixture: RevealFixture): Promise<undefined> {
  const { above, below } = await readRoom(fixture)
  expect(above).toBeGreaterThan(-slack)
  expect(below).toBeGreaterThan(-slack)
}

async function expectGap(fixture: RevealFixture): Promise<undefined> {
  const { below } = await readRoom(fixture)
  expect(below).toBeCloseTo(gap, 0)
}

for (const colorModel of colorModelList) {
  test(`a row opened just above the footer shows whole, as ${colorModel}`, async ({
    page,
  }) => {
    const fixture = await FixturePage.open(page, { colorModel })
    await openAt(fixture, 'below')
    await press(page.mouse, fixture)
    await page.mouse.up()
    await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
    await expect(page.locator(row).locator('.sliders')).toBeVisible()
    await expect(fixture.findField(fullKey)).toBeFocused()
    await expectWhole(fixture)
    await expectGap(fixture)
    expect(fixture.errorList).toEqual([])
  })
}

test('a row with room below stays where it is', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await openAt(fixture, 'above')
  const before = await fixture.readScroll()
  await press(page.mouse, fixture)
  await page.mouse.up()
  await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  expect(await fixture.readScroll()).toBe(before)
  await expectWhole(fixture)
})

test('the page waits for the mouse button before it moves', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await openAt(fixture, 'below')
  const before = await fixture.readScroll()
  await press(page.mouse, fixture)
  await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  expect(await fixture.readScroll()).toBe(before)
  await page.mouse.up()
  await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  await expectWhole(fixture)
})

test('a row reached with the keyboard comes out from the heading', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await openAt(fixture, 'above')
  const { height } = await fixture.readBox(row)
  await fixture.scrollTo((await fixture.readScroll()) + height)
  await fixture.findField(fullKey).focus()
  await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  await expectWhole(fixture)
})

test('a group line reached with the keyboard is not hidden', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const line = '.letter-group:last-child > summary'
  await page.locator(line).focus()
  await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  const { height, y: top } = await fixture.readBox(line)
  const footer = await fixture.readBox('.services')
  expect(top + height).toBeLessThan(footer.y + slack)
})
