import { expect, test } from '@playwright/test'

import { message } from '../../../../src/message.ts'
import { FixturePage } from '../../fixture/page.ts'
import { fixtureSettleMs } from '../../fixture/settle.ts'

const fullKey = 'aPrimaryColor'
const selectId = '#commit-mode-select'
const outside = '#search-input'
const {
  page: { commitMode: text },
} = message

function writeChoice(commitMode: string): object {
  return { command: 'settingChosen', key: 'commitMode', value: commitMode }
}

test('the list shows the mode in force', async ({ page }) => {
  await FixturePage.open(page, { commitMode: 'onBlurOrEnter' })
  await expect(page.locator(`${selectId} option:checked`)).toHaveText(
    text.choice.onBlurOrEnter
  )
})

test('a chosen mode holds at once', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const field = fixture.findField(fullKey)
  const edit = { command: 'leafEdited', fullKey, hex: '112233ff' }
  const late = writeChoice('onBlurOrEnter')

  await test.step('saving waits for the field to be left', async () => {
    await fixture.choose(selectId, 'onBlurOrEnter')
    await field.fill('112233ff')
    await page.waitForTimeout(fixtureSettleMs.commitDebounce)
    expect(await fixture.readPosted()).toEqual([late])
    await page.locator(outside).click()
    expect(await fixture.readPosted()).toEqual([late, edit])
  })
  await test.step('back to saving while typing', async () => {
    await fixture.choose(selectId, 'immediate')
    await field.fill('445566ff')
    await page.waitForTimeout(fixtureSettleMs.commitDebounce)
    expect(await fixture.readPosted()).toEqual([
      late,
      edit,
      writeChoice('immediate'),
      { ...edit, hex: '445566ff' },
    ])
  })
  expect(fixture.errorList).toEqual([])
})
