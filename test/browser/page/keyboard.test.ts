import { type Page, expect, test } from '@playwright/test'

import { message } from '../../../src/message.ts'
import { FixturePage } from '../fixture/page.ts'

const tabCount = 45
const {
  page: { menu: text, row: rowText },
} = message

async function pressTab(
  page: Readonly<{ keyboard: Readonly<Pick<Page['keyboard'], 'press'>> }>,
  count: number,
  check: () => Promise<undefined>
): Promise<undefined> {
  if (count === 0) {
    return
  }
  await page.keyboard.press('Tab')
  await check()
  await pressTab(page, count - 1, check)
}

for (const key of ['Enter', 'Space', 'Escape', 'Tab']) {
  test(`${key} dismisses the cover`, async ({ page }) => {
    const fixture = await FixturePage.open(page, {}, key)
    await expect(page.locator('#cover-page')).toHaveClass(/hidden/v)
    expect(await fixture.countOpen()).toBe(0)
    expect(fixture.errorList).toEqual([])
  })
}

test('Tab never stops on something hidden', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const lost = page.locator('.hidden:focus, .hidden :focus')
  await pressTab(page, tabCount, async () => {
    await expect(lost).toHaveCount(0)
  })
  expect(fixture.errorList).toEqual([])
})

test('Escape in the menu gives the focus back to its button', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  const button = page.getByRole('button', { name: text.title })
  await button.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('menuitem', { name: text.help })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  expect(fixture.errorList).toEqual([])
})

test('the controls of a row say which color they change', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const row = fixture.findRow('aPrimaryColor')
  await expect(row.getByRole('textbox')).toHaveAccessibleName('aPrimaryColor')
  await expect(row.locator('.remove-button')).toHaveAccessibleName(
    rowText.label(rowText.removeTitle, 'aPrimaryColor')
  )
  await row.getByRole('textbox').click()
  await expect(row.getByRole('group')).toHaveAccessibleName('aPrimaryColor')
  expect(fixture.errorList).toEqual([])
})
