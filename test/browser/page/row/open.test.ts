import { type Locator, type Page, expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

type OpenPage = Readonly<{
  evaluate: Page['evaluate']
  locator: (selector: string) => Locator
  mouse: Readonly<Pick<Page['mouse'], 'down' | 'move' | 'up'>>
  waitForTimeout: Page['waitForTimeout']
}>

const upperKey = 'statusBar.background'
const lowerKey = 'statusBar.foreground'
const upperRow = `li.leaf:has(input.rgb-input[data-full-key="${upperKey}"])`
const upperGroup = `.letter-group:has(${upperRow})`
const lowerGroup = `${upperGroup} + .letter-group`
const pressMs = 120
const smoothStep = 4

class OpenRow {
  readonly #fixture: Readonly<Pick<FixturePage, 'expandAll' | 'findField'>>

  readonly #page: OpenPage

  public constructor(
    page: OpenPage,
    fixture: Readonly<Pick<FixturePage, 'expandAll' | 'findField'>>
  ) {
    this.#fixture = fixture
    this.#page = page
  }

  public get slider(): Locator {
    return this.#page.locator(upperRow).locator('.sliders')
  }

  public async countStep(
    target: Readonly<Pick<Locator, 'click'>>
  ): Promise<number> {
    await this.#watchHeight()
    await target.click()
    await this.#page.waitForTimeout(fixtureSettleMs.disclosure)
    return await this.#page.evaluate(() => {
      const mark = performance.getEntriesByType('mark')
      performance.clearMarks()
      const height = new Set(mark.map(({ name }) => name))
      return height.size
    })
  }

  public async open(): Promise<undefined> {
    await this.#fixture.expandAll()
    await this.#fixture.findField(upperKey).click()
    await this.#page.waitForTimeout(fixtureSettleMs.scrollAnimation)
    await expect(this.slider).toBeVisible()
  }

  public async press(
    target: Readonly<Pick<Locator, 'boundingBox'>>
  ): Promise<undefined> {
    const { mouse } = this.#page
    const box = await target.boundingBox()
    const { height = 0, width = 0, x: left = 0, y: top = 0 } = box ?? {}
    await mouse.move(left + width / 2, top + height / 2)
    await mouse.down()
    await this.#page.waitForTimeout(pressMs)
  }

  async #watchHeight(): Promise<undefined> {
    await this.#page.locator(upperRow).evaluate((item) => {
      const observer = new ResizeObserver(() => {
        performance.mark(String(item.getBoundingClientRect().height))
      })
      observer.observe(item)
    })
    await this.#page.waitForTimeout(pressMs)
  }
}

test('a click on a line below an open row reaches it', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const row = new OpenRow(page, fixture)
  await row.open()
  const line = page.locator(`${lowerGroup} > summary`)
  await line.scrollIntoViewIfNeeded()
  await row.press(line)
  await page.mouse.up()
  await expect(page.locator(lowerGroup)).not.toHaveAttribute('open')
  await expect(row.slider).toBeHidden()
  expect(fixture.errorList).toEqual([])
})

test('a button of a row below an open one is hit', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const row = new OpenRow(page, fixture)
  await row.open()
  await row.press(fixture.findRow(lowerKey).locator('.default-button'))
  await expect(row.slider).toBeVisible()
  await page.mouse.up()
  await expect(fixture.findField(lowerKey)).toHaveValue('default')
  await expect(fixture.findRow(lowerKey).locator('.sliders')).toBeVisible()
  await expect(row.slider).toBeHidden()
})

test('a row opens and closes smoothly', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const row = new OpenRow(page, fixture)
  await fixture.expandAll()
  expect(await row.countStep(fixture.findField(upperKey))).toBeGreaterThan(
    smoothStep
  )
  await expect(row.slider).toBeVisible()
  expect(await row.countStep(page.locator('h2'))).toBeGreaterThan(smoothStep)
  await expect(row.slider).toBeHidden()
})

test('a row opens at once when less motion is asked for', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const fixture = await FixturePage.open(page)
  const row = new OpenRow(page, fixture)
  await fixture.expandAll()
  expect(await row.countStep(fixture.findField(upperKey))).toBe(1 + 1)
  await expect(row.slider).toBeVisible()
})
