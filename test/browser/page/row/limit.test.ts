import { type Locator, type Page, expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'

const fullKey = 'aSecondaryColor'

async function addPlainInput(
  page: Readonly<Pick<Page, 'evaluate' | 'locator'>>
): Promise<Locator> {
  const id = 'plain-input'
  await page.evaluate((plainId) => {
    const input = globalThis.document.createElement('input')
    input.id = plainId
    globalThis.document.body.append(input)
  }, id)
  return page.locator(`#${id}`)
}

for (const { kept, typed } of [
  { kept: '#28131dff', typed: '#28131dff00' },
  { kept: '28131dff', typed: '28131dff00' },
  { kept: '28131dff', typed: '28131dffx' },
  { kept: 'rgb(40, 19, 29)', typed: 'rgb(40, 19, 29)' },
  { kept: 'hsla(331, 36%, 12%, 0.5)', typed: 'hsla(331, 36%, 12%, 0.5)' },
  { kept: 'default', typed: 'default' },
]) {
  test(`typing ${typed} leaves ${kept}`, async ({ page }) => {
    const fixture = await FixturePage.open(page)
    await fixture.expandAll()
    const field = fixture.findField(fullKey)
    await field.pressSequentially(typed)
    await expect(field).toHaveValue(kept)
    expect(fixture.errorList).toEqual([])
  })
}

test('a full hex color can still be changed', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(fullKey)

  await test.step('a digit in the middle is refused', async () => {
    await field.pressSequentially('28131dff')
    await field.press('Home')
    await field.press('0')
    await expect(field).toHaveValue('28131dff')
  })
  await test.step('the # still fits in front', async () => {
    await field.press('#')
    await expect(field).toHaveValue('#28131dff')
  })
  await test.step('typing over a selected digit replaces it', async () => {
    await field.press('Shift+ArrowRight')
    await field.press('4')
    await expect(field).toHaveValue('#48131dff')
  })
  expect(fixture.errorList).toEqual([])
})

test('pasted text goes in whole', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(fullKey)
  const pasted = '#28131dff00'
  const source = await addPlainInput(page)
  await source.fill(pasted)
  await test.step('cut there, pasted here', async () => {
    await source.press('ControlOrMeta+a')
    await source.press('ControlOrMeta+x')
    await field.press('ControlOrMeta+v')
  })
  await expect(field).toHaveValue(pasted)
  await expect(field).toHaveClass(/invalid/v)
  expect(fixture.errorList).toEqual([])
})
