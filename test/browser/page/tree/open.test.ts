import { type Locator, type Page, expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

type OpenFixture = Readonly<
  Pick<FixturePage, 'readBox' | 'readScroll' | 'scrollTo'>
>

type OpenPage = Readonly<{
  locator: (selector: string) => Locator
  mouse: Readonly<Pick<Page['mouse'], 'down' | 'move' | 'up'>>
  waitForTimeout: Page['waitForTimeout']
}>

type OpenRoom = Readonly<{ above: number; below: number; line: number }>

const pointerLeft = 40
const shortView = { height: 405, width: 480 }
const slack = 1

class OpenGroup {
  readonly #fixture: OpenFixture

  readonly #page: OpenPage

  readonly #selector: string

  public constructor(page: OpenPage, fixture: OpenFixture, letter: string) {
    this.#fixture = fixture
    this.#page = page
    this.#selector = `.letter-group:has(.letter:text-is("${letter}"))`
  }

  public get details(): Locator {
    return this.#page.locator(this.#selector)
  }

  public get line(): Locator {
    return this.#page.locator(`${this.#selector} > summary`)
  }

  public async click(clickCount = 1): Promise<undefined> {
    await this.clickAt(await this.readMiddle(), clickCount)
  }

  public async clickAt(top: number, clickCount: number): Promise<undefined> {
    const { mouse } = this.#page
    await mouse.move(pointerLeft, top)
    await mouse.down({ clickCount })
    await mouse.up({ clickCount })
    await this.#page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  }

  public async putAtBottom(): Promise<undefined> {
    const { line } = await this.readRoom()
    await this.#fixture.scrollTo((await this.#fixture.readScroll()) - line)
    const { line: left } = await this.readRoom()
    expect(Math.abs(left)).toBeLessThan(slack)
  }

  public async readMiddle(): Promise<number> {
    const { height, y: top } = await this.#fixture.readBox(
      `${this.#selector} > summary`
    )
    return top + height / 2
  }

  public async readRoom(): Promise<OpenRoom> {
    const whole = await this.#fixture.readBox(this.#selector)
    const line = await this.#fixture.readBox(`${this.#selector} > summary`)
    const content = await this.#fixture.readBox('.content')
    const bottom = content.y + content.height
    return {
      above: line.y - content.y,
      below: bottom - whole.y - whole.height,
      line: bottom - line.y - line.height,
    }
  }
}

test('a group opened at the bottom shows all it holds', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const group = new OpenGroup(page, fixture, 'S')
  await group.putAtBottom()
  await group.click()
  await expect(group.details).toHaveAttribute('open', '')
  const { above, below } = await group.readRoom()
  expect(below).toBeGreaterThan(-slack)
  expect(above).toBeGreaterThan(slack)
  expect(fixture.errorList).toEqual([])
})

test('a group too long to fit keeps its line at the top', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.setViewportSize(shortView)
  await page.waitForTimeout(fixtureSettleMs.letterJumpRebuild)
  const group = new OpenGroup(page, fixture, 'E')
  await group.putAtBottom()
  await group.click()
  const { above, below } = await group.readRoom()
  expect(Math.abs(above)).toBeLessThan(slack)
  expect(below).toBeLessThan(0)
})

test('a group that fits moves nothing', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const before = await fixture.readScroll()
  const group = new OpenGroup(page, fixture, 'E')
  await group.click()
  expect(await fixture.readScroll()).toBe(before)
})

test('a group opened with the keyboard shows all it holds', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  const group = new OpenGroup(page, fixture, 'S')
  await group.putAtBottom()
  await group.line.focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
  const { below } = await group.readRoom()
  expect(below).toBeGreaterThan(-slack)
})

test('without motion the list is moved all the same', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const fixture = await FixturePage.open(page)
  const group = new OpenGroup(page, fixture, 'S')
  await group.putAtBottom()
  await group.click()
  const { below } = await group.readRoom()
  expect(below).toBeGreaterThan(-slack)
})

test('a double click opens its group and hits no other line', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  const group = new OpenGroup(page, fixture, 'S')
  await group.putAtBottom()
  const middle = await group.readMiddle()
  await group.click()
  await group.clickAt(middle, 1 + 1)
  await expect(group.details).toHaveAttribute('open', '')
  expect(await fixture.countOpen()).toBe(1)
})

test('a second click on a line that stays put folds it', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const group = new OpenGroup(page, fixture, 'E')
  await group.click()
  await group.clickAt(await group.readMiddle(), 1 + 1)
  expect(await fixture.countOpen()).toBe(0)
})
