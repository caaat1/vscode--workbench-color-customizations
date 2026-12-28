import { expect, test } from '@playwright/test'

import { message } from '../../../../src/message.ts'
import { FixturePage } from '../../fixture/page.ts'

const {
  page: { search: text, tree: treeText },
} = message
const farDown = 900

test('a full color id is found by name and marked across its parts', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.search('Bar.back')
  await expect(page.locator('#search-result-count')).toHaveText(
    text.found(1, 1)
  )
  await expect(page.locator('mark.search-match')).toHaveText(['Bar.', 'back'])
  await fixture.search('')
  await expect(page.locator('mark.search-match')).toHaveCount(0)
  expect(fixture.errorList).toEqual([])
})

test('words are found in any order and marked apart', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const count = page.locator('#search-result-count')
  await fixture.search('  DEBUGGING  status ')
  await expect(count).toHaveText(text.found(1, 1))
  await expect(page.locator('mark.search-match')).toHaveText([
    'status',
    'debugging',
  ])
  await fixture.search('status nowhere')
  await expect(count).toHaveText(text.found(0, 0))
  await fixture.search(' '.repeat(3))
  await expect(count).toBeHidden()
  expect(fixture.errorList).toEqual([])
})

test('a search starts at its first match and gives the place back', async ({
  page,
}) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  await fixture.scrollTo(farDown)
  await fixture.search('primary')
  expect(await fixture.readScroll()).toBe(0)
  await fixture.search('')
  expect(await fixture.readScroll()).toBe(farDown)
  expect(fixture.errorList).toEqual([])
})

test('the tree buttons follow what a search opens', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const first = page.locator('#toggle-button-1')
  await fixture.search('primary')
  await expect(first).toBeVisible()
  await expect(first).toHaveText(treeText.collapseAll)
  await fixture.search('')
  await expect(first).toBeHidden()
  expect(fixture.errorList).toEqual([])
})
