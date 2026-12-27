import { expect, test } from '@playwright/test'

import { message } from '../../../../src/message.ts'
import { FixturePage } from '../../fixture/page.ts'

const fullKey = 'zPrimaryColor'
const {
  page: { row: text },
} = message

test('the swatch says what it shows, as it changes', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(fullKey)
  const swatch = fixture.findRow(fullKey).locator('.swatch')
  await expect(swatch).toHaveAttribute('title', text.swatch.unset)

  await test.step('typed', async () => {
    await field.fill('11223380')
    await expect(swatch).toHaveAttribute('title', text.swatch.transparent(50))
    await field.fill('112233ff')
    await expect(swatch).toHaveAttribute('title', '')
    await field.fill('112')
    await field.fill('11')
    await expect(swatch).toHaveAttribute('title', text.swatch.invalid)
  })
  await test.step('set to default', async () => {
    await fixture.findRow(fullKey).locator('.default-button').click()
    await expect(swatch).toHaveAttribute('title', text.swatch.default)
  })
  expect(fixture.errorList).toEqual([])
})
