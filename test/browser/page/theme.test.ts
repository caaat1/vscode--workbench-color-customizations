import { expect, test } from '@playwright/test'

import { FixturePage } from '../fixture/page.ts'

const system = [
  { colorScheme: 'dark', theme: 'vscode-light', wanted: 'light' },
  { colorScheme: 'light', theme: 'vscode-dark', wanted: 'dark' },
] as const

for (const { colorScheme, theme, wanted } of system) {
  test(`a ${wanted} theme wins over a ${colorScheme} system`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await FixturePage.open(page)
    await page.evaluate((name) => {
      const {
        document: { body, documentElement },
      } = globalThis
      body.classList.add(name)
      documentElement.style.setProperty(
        '--vscode-editor-background',
        'rgb(1, 2, 3)'
      )
    }, theme)
    await expect(page.locator('html')).toHaveCSS('color-scheme', wanted)
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      'rgb(1, 2, 3)'
    )
  })
}
