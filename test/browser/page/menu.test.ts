import { expect, test } from '@playwright/test'

import { message } from '../../../src/message.ts'
import { FixturePage } from '../fixture/page.ts'

const lowViewport = { height: 260, width: 480 }

test('the menu opens upward, fully inside the viewport', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.locator('#menu-button').click()
  const dropdown = page.locator('#menu-dropdown')
  await expect(dropdown).not.toHaveClass(/hidden/v)
  const { y: top } = await fixture.readBox('#menu-dropdown')
  expect(top).toBeGreaterThanOrEqual(0)
  expect(fixture.errorList).toEqual([])
})

test('the settings open in full in a low window', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.setViewportSize(lowViewport)
  await page.locator('#settings-button').click()
  const { y: top } = await fixture.readBox('#settings-dropdown')
  expect(top).toBeGreaterThanOrEqual(0)
  await page.locator('#color-model-select').click({ trial: true })
  expect(fixture.errorList).toEqual([])
})

test('Escape and a click outside both close the menu', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const button = page.locator('#menu-button')
  const dropdown = page.locator('#menu-dropdown')

  await test.step('Escape', async () => {
    await button.click()
    await expect(dropdown).not.toHaveClass(/hidden/v)
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(dropdown).toHaveClass(/hidden/v)
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })
  await test.step('a click outside', async () => {
    await button.click()
    await expect(dropdown).not.toHaveClass(/hidden/v)
    await page.locator('h2').click()
    await expect(dropdown).toHaveClass(/hidden/v)
  })
  expect(fixture.errorList).toEqual([])
})

test('leaving the page closes the settings', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const button = page.locator('#settings-button')
  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await page.evaluate(() => {
    globalThis.dispatchEvent(new Event('blur'))
  })
  await expect(page.locator('#settings-dropdown')).toHaveClass(/hidden/v)
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(fixture.errorList).toEqual([])
})

test('the gear and the menu are never open together', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  const menu = page.locator('#menu-dropdown')
  const setting = page.locator('#settings-dropdown')

  await test.step('the gear first', async () => {
    await page.locator('#settings-button').click()
    await expect(setting).not.toHaveClass(/hidden/v)
  })
  await test.step('then the menu', async () => {
    await page.locator('#menu-button').click()
    await expect(setting).toHaveClass(/hidden/v)
    await expect(menu).not.toHaveClass(/hidden/v)
  })
  await test.step('and the gear again', async () => {
    await page.locator('#settings-button').click()
    await expect(menu).toHaveClass(/hidden/v)
  })
  expect(fixture.errorList).toEqual([])
})

test('all settings are asked of VS Code', async ({ page }) => {
  const fixture = await FixturePage.open(page)
  await page.locator('#settings-button').click()
  const box = await fixture.readBox('#settings-dropdown')
  expect(box.x).toBeGreaterThanOrEqual(0)
  const {
    page: { setting: text },
  } = message
  await page.getByRole('button', { name: text.all }).click()
  await expect(page.locator('#settings-dropdown')).toHaveClass(/hidden/v)
  expect(await fixture.readPosted()).toEqual([{ command: 'settingsRequested' }])
  expect(fixture.errorList).toEqual([])
})
