import { expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

const leastGlideMs = 200

async function readEnd(
  fixture: Readonly<Pick<FixturePage, 'readBox' | 'readHeight'>>
): Promise<number> {
  const { height } = await fixture.readBox('.content')
  return (await fixture.readHeight()) - height
}

for (const { button, edge, name, offset } of [
  { button: 'bottom', edge: 'top', name: 'to the bottom', offset: 0 },
  { button: 'bottom', edge: 'bottom', name: 'to the near bottom', offset: 300 },
  { button: 'page-down', edge: 'bottom', name: 'the last page', offset: 100 },
  { button: 'page-up', edge: 'top', name: 'the first page', offset: 100 },
  { button: 'top', edge: 'bottom', name: 'to the top', offset: 0 },
] as const) {
  test(`scrolling ${name} slows down before it rests`, async ({ page }) => {
    const fixture = await FixturePage.open(page)
    await fixture.expandAll()
    const start = { bottom: (await readEnd(fixture)) - offset, top: offset }
    await fixture.scrollTo(start[edge])
    await fixture.watchScroll()
    await page.locator(`#scroll-${button}`).click()
    await page.waitForTimeout(fixtureSettleMs.scrollAnimation)
    expect(await fixture.readScrollMs()).toBeGreaterThan(leastGlideMs)
    expect(fixture.errorList).toEqual([])
  })
}
