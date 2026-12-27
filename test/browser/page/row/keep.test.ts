import { expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

const fullKey = 'aPrimaryColor'
const otherKey = 'aSecondaryColor'
const selectId = '#representation-select'
const outside = '#search-input'
const plum = '28131dff'

function writeEdit(hex: string, key = fullKey): object {
  return { command: 'leafEdited', fullKey: key, hex }
}

for (const representation of ['hex', 'rgb', 'hsl']) {
  test(`visiting a field changes nothing, shown as ${representation}`, async ({
    page,
  }) => {
    const source = { [fullKey]: '#28131D' }
    const fixture = await FixturePage.open(page, { source })
    await fixture.expandAll()
    await page.selectOption(selectId, representation)
    await fixture.findField(fullKey).click()
    await page.locator(outside).click()
    await fixture.findField(otherKey).click()
    await page.locator(outside).click()
    expect(await fixture.readPosted()).toEqual([])
    expect(fixture.errorList).toEqual([])
  })
}

test('a color survives a round trip through HSL', async ({ page }) => {
  const source = { [fullKey]: `#${plum}` }
  const fixture = await FixturePage.open(page, { source })
  await fixture.expandAll()
  await page.selectOption(selectId, 'hsl')
  await page.selectOption(selectId, 'hex')
  await expect(fixture.findField(fullKey)).toHaveValue(`#${plum}`)
  expect(fixture.errorList).toEqual([])
})

test('a color can be typed in RGB and HSL', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(otherKey)
  await page.selectOption(selectId, 'hsl')
  await field.pressSequentially('hsl(120, 100%, 50%)')
  await expect(field).toHaveValue('hsl(120, 100%, 50%)')
  await field.press('Enter')
  const posted = await fixture.readPosted()
  expect(posted).toEqual([writeEdit('00ff00ff', otherKey)])
  expect(fixture.errorList).toEqual([])
})

test('a slider gives an unset color its own alpha', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(otherKey)
  await field.click()
  await page.locator(outside).click()
  await field.click()
  await fixture.findRow(otherKey).locator('.slider.r').press('End')
  await expect(field).toHaveValue('#ff0000ff')
  expect(fixture.errorList).toEqual([])
})

test('Escape brings back what the row held when it was entered', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(fullKey)

  await test.step('a first edit, saved', async () => {
    await field.fill('112233ff')
    await page.locator(outside).click()
    expect(await fixture.readPosted()).toEqual([writeEdit('112233ff')])
  })
  await test.step('a second one, saved and taken back', async () => {
    await field.fill('445566ff')
    await page.waitForTimeout(fixtureSettleMs.commitDebounce)
    await field.press('Escape')
    await expect(field).toHaveValue('#112233ff')
  })
  expect(await fixture.readPosted()).toEqual(
    ['112233ff', '445566ff', '112233ff'].map((hex) => writeEdit(hex))
  )
  expect(fixture.errorList).toEqual([])
})

test('on blur mode saves a removal in a row without the focus', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page, { commitMode: 'onBlurOrEnter' })
  await fixture.expandAll()
  await fixture.findRow(fullKey).locator('.remove-button').click()
  await expect(fixture.findField(fullKey)).toHaveValue('')
  expect(await fixture.readPosted()).toEqual([
    { command: 'leafRemoved', fullKey },
  ])
  expect(fixture.errorList).toEqual([])
})

test('a color sent by the extension is shown, not sent back', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(otherKey)
  await page.evaluate(
    (message) => {
      globalThis.postMessage(message, '*')
    },
    { command: 'leafShown', fullKey: otherKey, text: plum }
  )
  await expect(field).toHaveValue(`#${plum}`)
  await expect(fixture.findRow(otherKey)).not.toHaveClass(/unset/v)
  await field.click()
  await page.locator(outside).click()
  expect(await fixture.readPosted()).toEqual([])
  expect(fixture.errorList).toEqual([])
})
