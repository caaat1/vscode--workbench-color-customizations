import { expect, test } from '@playwright/test'

import { colorModelList } from '../../../../src/colorData/model.ts'
import { message } from '../../../../src/message.ts'
import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

const fullKey = 'aPrimaryColor'
const otherKey = 'aSecondaryColor'
const outside = '#search-input'
const plum = '28131dff'
const {
  page: { row: text },
} = message
const { channel } = text

function writeEdit(hex: string, key = fullKey): object {
  return { command: 'leafEdited', fullKey: key, hex }
}

for (const colorModel of colorModelList) {
  test(`visiting a field changes nothing, shown as ${colorModel}`, async ({
    page,
  }) => {
    const source = { [fullKey]: '#28131D' }
    const fixture = await FixturePage.open(page, { colorModel, source })
    await fixture.expandAll()
    await fixture.findField(fullKey).click()
    await page.locator(outside).click()
    await fixture.findField(otherKey).click()
    await page.locator(outside).click()
    expect(await fixture.readPosted()).toEqual([])
    expect(fixture.errorList).toEqual([])
  })
}

for (const { hex, typed } of [
  { hex: '00ff00ff', typed: 'hsl(120, 100%, 50%)' },
  { hex: '2d5a87ff', typed: 'rgb(45, 90, 135)' },
  { hex: '2e5b87cc', typed: 'hwb(210 18% 47% / 80%)' },
]) {
  test(`${typed} turns into hex`, async ({ page }) => {
    const fixture = await FixturePage.open(page)
    await fixture.expandAll()
    const field = fixture.findField(otherKey)
    await field.pressSequentially(typed)
    await expect(field).toHaveValue(typed)
    await field.press('Enter')
    await expect(field).toHaveValue(`#${hex}`)
    expect(await fixture.readPosted()).toEqual([writeEdit(hex, otherKey)])
    expect(fixture.errorList).toEqual([])
  })
}

test('a slider gives an unset color its own alpha', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(otherKey)
  await field.click()
  await page.locator(outside).click()
  await field.click()
  await fixture
    .findRow(otherKey)
    .getByRole('slider', { name: channel.red.name })
    .press('End')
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
    (sent) => {
      globalThis.postMessage(sent, '*')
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

test('a color sent while another is being typed waits its turn', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page, { commitMode: 'onBlurOrEnter' })
  await fixture.expandAll()
  const field = fixture.findField(otherKey)
  await field.fill('#abc')
  await page.evaluate(
    (sent) => {
      globalThis.postMessage(sent, '*')
    },
    { command: 'leafShown', fullKey: otherKey, text: plum }
  )
  await page.waitForTimeout(fixtureSettleMs.scrollEvent)
  await expect(field).toHaveValue('#abc')

  await test.step('Escape gives the sent color', async () => {
    await field.press('Escape')
    await expect(field).toHaveValue(`#${plum}`)
    await page.locator(outside).click()
    expect(await fixture.readPosted()).toEqual([])
  })
  expect(fixture.errorList).toEqual([])
})
