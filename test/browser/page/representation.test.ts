import { expect, test } from '@playwright/test'

import { FixturePage } from '../fixture/page.ts'

const selectId = '#representation-select'

test('another representation rewrites every field', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField('aPrimaryColor')
  await expect(field).toHaveValue('#ff0000ff')

  await test.step('there and back', async () => {
    await fixture.choose(selectId, 'rgb')
    await expect(field).toHaveValue('rgb(255, 0, 0)')
    await fixture.choose(selectId, 'hsl')
    await expect(field).toHaveValue('hsl(0, 100%, 50%)')
    await fixture.choose(selectId, 'hex')
    await expect(field).toHaveValue('#ff0000ff')
  })
  expect(fixture.errorList).toEqual([])
})

test('a slider previews in the chosen representation', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.choose(selectId, 'rgb')
  const row = fixture.findRow('bPrimaryColor')
  const field = row.locator('input.rgb-input')
  await expect(field).toHaveValue('rgb(0, 255, 0)')
  await test.step('red to its end', async () => {
    const slider = row.locator('input.slider.r')
    await field.focus()
    await slider.focus()
    await slider.press('End')
  })
  await expect(field).toHaveValue('rgb(255, 255, 0)')
  expect(fixture.errorList).toEqual([])
})

test('a focused field keeps what is typed in it', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField('dPrimaryColor')
  await field.click()
  await field.fill('112233')
  await page.evaluate((selector) => {
    const select =
      globalThis.document.querySelector<HTMLSelectElement>(selector)
    select?.options.item(1)?.setAttribute('selected', '')
    select?.dispatchEvent(new Event('change'))
  }, selectId)
  await expect(field).toBeFocused()
  await expect(field).toHaveValue('112233')
  expect(fixture.errorList).toEqual([])
})

test('the representation kept in the settings is shown at once', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page, { representation: 'hsl' })
  await fixture.expandAll()
  const field = fixture.findField('aPrimaryColor')
  await expect(field).toHaveValue('hsl(0, 100%, 50%)')
  expect(await fixture.readPosted()).toEqual([])
  await fixture.choose(selectId, 'rgb')
  await expect(field).toHaveValue('rgb(255, 0, 0)')
  expect(await fixture.readPosted()).toEqual([
    { command: 'settingChosen', key: 'representation', value: 'rgb' },
  ])
  expect(fixture.errorList).toEqual([])
})
