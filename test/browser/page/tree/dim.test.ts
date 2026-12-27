import { expect, test } from '@playwright/test'

import { FixturePage } from '../../fixture/page.ts'

const outside = '#search-input'
const dimmed = '0.5'
const lit = '1'

function selectAround(kind: string, fullKey: string): string {
  return `.${kind}:has(input[data-full-key="${fullKey}"])`
}

test('a letter is dimmed while nothing below it is set', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const fullKey = 'zPrimaryColor'
  const field = fixture.findField(fullKey)
  const group = page.locator(selectAround('letter-group', fullKey))
  const letter = group.locator('.letter')
  await expect(letter).toHaveCSS('opacity', dimmed)
  await expect(group.locator('.count')).toHaveCSS('opacity', dimmed)

  await test.step('its first color lights it at once', async () => {
    await field.fill('112233ff')
    await expect(letter).toHaveCSS('opacity', lit)
    await expect(group.locator('.count')).toHaveCSS('opacity', lit)
  })
  await test.step('removing that color dims it again', async () => {
    await field.fill('')
    await page.locator(outside).click()
    await expect(letter).toHaveCSS('opacity', dimmed)
  })
})

test('a branch lights up with its first color', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const fullKey = 'editorOverviewRuler.errorForeground'
  const branch = page.locator(selectAround('branch-details', fullKey))
  const name = branch.locator('> summary > .entry-name')
  await expect(name).toHaveCSS('opacity', dimmed)
  await fixture.findField(fullKey).fill('default')
  await expect(name).toHaveCSS('opacity', lit)
})

test('a branch dims with the last color at any depth', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await fixture.expandAll()
  const deepKey = 'editor.lineHighlight.background'
  const branch = page.locator(selectAround('branch-details', deepKey))
  const outer = branch.first().locator('> summary > .entry-name')
  const inner = branch.last().locator('> summary > .entry-name')

  await test.step('a color further down keeps the outer one lit', async () => {
    await fixture.findField('editor.foreground').fill('')
    await expect(outer).toHaveCSS('opacity', lit)
    await expect(inner).toHaveCSS('opacity', lit)
  })
  await test.step('without it, both are dimmed', async () => {
    await fixture.findRow(deepKey).locator('.remove-button').click()
    await expect(outer).toHaveCSS('opacity', dimmed)
    await expect(inner).toHaveCSS('opacity', dimmed)
  })
})
