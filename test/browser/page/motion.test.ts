import { expect, test } from '@playwright/test'

import { FixturePage } from '../fixture/page.ts'

test('nothing moves when less motion is asked for', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.scrollTo(await fixture.readHeight())
  await page.locator('#scroll-top').click()
  expect(await fixture.readScroll()).toBe(0)
  const running = await page.evaluate(
    () => globalThis.document.getAnimations().length
  )
  expect(running).toBe(0)
  expect(fixture.errorList).toEqual([])
})
