import { type Locator, expect, test } from '@playwright/test'

import {
  type ColorModel,
  colorModelList,
} from '../../../../src/colorData/model.ts'
import { message } from '../../../../src/message.ts'
import { FixturePage } from '../../fixture/page.ts'

const fullKey = 'aPrimaryColor'
const deepKey = 'editor.lineHighlight.background'
const selectId = '#color-model-select'
const source = { [deepKey]: '#2d5a87cc', [fullKey]: '#2d5a87cc' }
const {
  page: { row: text },
} = message
const { channel } = text

const numberMap = new Map<ColorModel, readonly string[]>([
  ['hex', []],
  ['hsl', ['210', '50', '35', '80']],
  ['hwb', ['210', '18', '47', '80']],
  ['rgb', ['45', '90', '135', '80']],
])

async function readNumber(
  row: Readonly<Pick<Locator, 'getByRole'>>
): Promise<readonly string[]> {
  const list = await row.getByRole('spinbutton').all()
  return await Promise.all(list.map(async (each) => await each.inputValue()))
}

for (const colorModel of colorModelList) {
  test(`${colorModel}: hex field, and its own sliders`, async ({ page }) => {
    const fixture = await FixturePage.open(page, { source })
    await fixture.expandAll()
    await fixture.choose(selectId, colorModel)
    const field = fixture.findField(fullKey)
    await expect(field).toHaveValue('#2d5a87cc')
    await field.click()
    const row = fixture.findRow(fullKey)
    await expect(row.getByRole('slider')).toHaveCount(4)
    expect(await readNumber(row)).toEqual(numberMap.get(colorModel))
  })

  for (const width of [320, 420, 600, 900, 1100]) {
    test(`${colorModel}: all sliders fit ${String(width)} px`, async ({
      page,
    }) => {
      const fixture = await FixturePage.open(page, { colorModel, source })
      await page.setViewportSize({ height: 640, width })
      await fixture.expandAll()
      await fixture.findField(deepKey).click()
      const right = await fixture
        .findRow(deepKey)
        .getByRole('slider')
        .evaluateAll((list) =>
          list.map((each) => each.getBoundingClientRect().right)
        )
      expect(right).toHaveLength(4)
      expect(Math.max(...right)).toBeLessThan(width)
    })
  }
}

test('a number moves its slider and the hex value', async ({ page }) => {
  const fixture = await FixturePage.open(page, {
    colorModel: 'hsl',
    source,
  })
  await fixture.expandAll()
  const field = fixture.findField(fullKey)
  await field.click()
  const row = fixture.findRow(fullKey)
  await row.getByRole('spinbutton', { name: channel.lightness.name }).fill('70')
  const slider = row.getByRole('slider', { name: channel.lightness.name })
  await expect(slider).toHaveValue('70')
  await expect(field).toHaveValue('#8cb2d9cc')
  expect(fixture.errorList).toEqual([])
})

test('too high a number counts as the highest', async ({ page }) => {
  const fixture = await FixturePage.open(page, {
    colorModel: 'hsl',
    source,
  })
  await fixture.expandAll()
  await fixture.findField(fullKey).click()
  const number = fixture
    .findRow(fullKey)
    .getByRole('spinbutton', { name: channel.lightness.name })
  await number.fill('700')
  await number.press('Enter')
  await fixture.findField(fullKey).click()
  await expect(number).toHaveValue('100')
  expect(await fixture.readPosted()).toEqual([
    { command: 'leafEdited', fullKey, hex: 'ffffffcc' },
  ])
  expect(fixture.errorList).toEqual([])
})

test('an emptied number changes nothing and comes back', async ({ page }) => {
  const fixture = await FixturePage.open(page, {
    colorModel: 'rgb',
    source,
  })
  await fixture.expandAll()
  await fixture.findField(fullKey).click()
  const number = fixture
    .findRow(fullKey)
    .getByRole('spinbutton', { name: channel.red.name })
  await number.fill('')
  await expect(fixture.findField(fullKey)).toHaveValue('#2d5a87cc')
  await fixture.findField(fullKey).click()
  await expect(number).toHaveValue('45')
  expect(await fixture.readPosted()).toEqual([])
  expect(fixture.errorList).toEqual([])
})

test('Escape in a number gives the color back', async ({ page }) => {
  const fixture = await FixturePage.open(page, {
    colorModel: 'hwb',
    source,
  })
  await fixture.expandAll()
  const field = fixture.findField(fullKey)
  await field.click()
  const number = fixture
    .findRow(fullKey)
    .getByRole('spinbutton', { name: channel.whiteness.name })
  await number.fill('5')
  await number.press('Escape')
  await expect(field).toHaveValue('#2d5a87cc')
  await expect(number).toHaveValue('18')
  expect(fixture.errorList).toEqual([])
})

test('a grey remembers its hue', async ({ page }) => {
  const fixture = await FixturePage.open(page, {
    colorModel: 'hsl',
    source,
  })
  await fixture.expandAll()
  const field = fixture.findField(fullKey)
  await field.click()
  const row = fixture.findRow(fullKey)
  const hue = row.getByRole('slider', { name: channel.hue.name })
  const saturation = row.getByRole('slider', { name: channel.saturation.name })

  await test.step('grey', async () => {
    await saturation.press('Home')
    await expect(field).toHaveValue('#5a5a5acc')
    await page.locator('#search-input').click()
    await field.click()
    await expect(hue).toHaveValue('210')
  })
  await test.step('back to the blue it was', async () => {
    await saturation.press('End')
    await expect(field).toHaveValue('#005ab4cc')
  })
  expect(fixture.errorList).toEqual([])
})

test('another hex value moves every slider', async ({ page }) => {
  const fixture = await FixturePage.open(page, {
    colorModel: 'hsl',
    source,
  })
  await fixture.expandAll()
  await fixture.findField(fullKey).fill('#00ff00')
  const number = await readNumber(fixture.findRow(fullKey))
  expect(number).toEqual(['120', '100', '50', '100'])
  expect(fixture.errorList).toEqual([])
})

test('only the opacity slider has a path of its own', async ({ page }) => {
  const fixture = await FixturePage.open(page, { source })
  await fixture.expandAll()
  await fixture.findField(fullKey).click()
  const slider = fixture.findRow(fullKey).getByRole('slider')
  const look = await slider.evaluateAll((list) =>
    list.map((each) => {
      const { accentColor, appearance } = globalThis.getComputedStyle(each)
      return { accentColor, appearance }
    })
  )
  expect(look.map(({ appearance }) => appearance)).toEqual([
    'auto',
    'auto',
    'auto',
    'none',
  ])
  const accent = new Set(look.map(({ accentColor }) => accentColor))
  expect(accent.size).toBe(1)
  expect(fixture.errorList).toEqual([])
})

test('the row passes its color on to the opacity slider', async ({ page }) => {
  const fixture = await FixturePage.open(page, { source })
  await fixture.expandAll()
  const slider = fixture.findRow(fullKey).getByRole('slider').last()
  await fixture.findField(fullKey).fill('#00ff0080')
  await expect(slider).toHaveCSS('--leaf-color', '#00ff0080')
  await fixture.findField(fullKey).fill('')
  await expect(slider).toHaveCSS('--leaf-color', '')
  expect(fixture.errorList).toEqual([])
})
