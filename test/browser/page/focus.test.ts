import { type Locator, expect, test } from '@playwright/test'

import { FixturePage } from '../fixture/page.ts'

const headingSelector = '.letter-group > summary'
const focusColor = 'rgb(10, 20, 30)'

async function readStyle(
  target: Readonly<Pick<Locator, 'evaluate'>>,
  name: string
): Promise<string> {
  return await target.evaluate(
    (element, property) =>
      globalThis.getComputedStyle(element).getPropertyValue(property),
    name
  )
}

test('a clicked heading keeps no highlight once the mouse leaves', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await page.evaluate(() => {
    globalThis.document.documentElement.style.setProperty(
      '--vscode-textLink-activeForeground',
      'rgb(0, 0, 255)'
    )
  })
  const heading = page.locator(headingSelector).first()
  const resting = await readStyle(heading, 'color')

  await heading.click()
  expect(await readStyle(heading, 'color')).toBe('rgb(0, 0, 255)')

  await page.mouse.move(0, 0)
  await expect(heading).toBeFocused()
  expect([
    await readStyle(heading, 'color'),
    await readStyle(heading, 'outline-style'),
  ]).toEqual([resting, 'none'])
  expect(fixture.errorList).toEqual([])
})

test('a heading and a button reached by keyboard are outlined', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  const button = page.getByRole('button', { name: 'Expand all' })
  await page.keyboard.press('Tab')
  await expect(button).toBeFocused()
  expect(await readStyle(button, 'outline-style')).toBe('solid')

  await page.keyboard.press('Tab')
  const heading = page.locator(headingSelector).first()
  await expect(heading).toBeFocused()
  expect(await readStyle(heading, 'outline-style')).toBe('solid')
  expect(fixture.errorList).toEqual([])
})

test('a slider used with the mouse takes the outline of the theme', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page, { colorModel: 'hsl' })
  await fixture.setTheme('--vscode-focusBorder', focusColor)
  await fixture.expandAll()
  await fixture.findField('aPrimaryColor').click()
  const slider = fixture.findRow('aPrimaryColor').locator('.slider').first()
  await slider.click()
  await expect(slider).toBeFocused()
  expect(await readStyle(slider, 'outline')).toBe(`${focusColor} solid 1px`)
  expect(fixture.errorList).toEqual([])
})
