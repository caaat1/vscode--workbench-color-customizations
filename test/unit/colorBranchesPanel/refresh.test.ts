import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'
import { settingsKey } from '@fibber/workbench-color-customizations-hwb/settings'

import { activate } from '../../../src/extension.ts'
import { escapeHtml } from '../../../src/html/escape.ts'
import { message } from '../../../src/message.ts'
import { fake } from '../../fake/vscode/control.ts'
import type { FakePanel } from '../../fake/vscode/panel.ts'

const editId = 'workbench-color-customizations.editWorkbenchColorCustomizations'
const settingsPath = '/work/.vscode/settings.json'
const fullKey = 'statusBar.background'
const before = { foreground: '#222222ff', [fullKey]: '#111111ff' }

function writeColor(color: object): undefined {
  fake.writeFile(settingsPath, JSON.stringify({ [settingsKey]: color }))
}

async function writeByHand(color: object): Promise<undefined> {
  writeColor(color)
  await fake.announceSetting(settingsKey)
}

async function open(): Promise<FakePanel> {
  await activate(fake.createHost())
  await fake.runCommand(editId)
  const panel = fake.panelList.at(-1)
  assert.ok(panel !== undefined)
  return panel
}

beforeEach(() => {
  fake.setWorkspace({ folder: '/work' })
  writeColor(before)
})

afterEach(() => {
  fake.reset()
})

await test('a color changed by hand is shown in its row alone', async () => {
  const { webview } = await open()
  await writeByHand({ ...before, [fullKey]: '#abcdef' })
  assert.deepEqual(webview.postedList, [
    { command: 'leafShown', fullKey, text: 'abcdefff' },
  ])
  assert.equal(webview.renderCount, 1)
})

await test('colors added and removed by hand are shown', async () => {
  const { webview } = await open()
  await writeByHand({ focusBorder: 'default', [fullKey]: before[fullKey] })
  assert.deepEqual(webview.postedList, [
    { command: 'leafShown', fullKey: 'foreground', text: '' },
    { command: 'leafShown', fullKey: 'focusBorder', text: 'default' },
  ])
})

await test('the panel does not answer its own saves', async () => {
  const { webview } = await open()
  await webview.receive({ command: 'leafEdited', fullKey, hex: 'aabbccdd' })
  await fake.announceSetting(settingsKey)
  assert.deepEqual(webview.postedList, [])
  assert.equal(webview.renderCount, 1)
})

await test('a color being saved wins over an older change by hand', async () => {
  const { webview } = await open()
  const refreshed = writeByHand({ ...before, [fullKey]: '#abcdef' })
  await webview.receive({ command: 'leafEdited', fullKey, hex: 'aabbccdd' })
  await refreshed
  assert.deepEqual(webview.postedList, [])
  assert.match(fake.readFile(settingsPath) ?? '', /#aabbccdd/v)
})

await test('a later edit keeps what was changed by hand', async () => {
  const { webview } = await open()
  await writeByHand({ ...before, foreground: '#333333ff' })
  await webview.receive({ command: 'leafEdited', fullKey, hex: 'aabbccdd' })
  assert.deepEqual(JSON.parse(fake.readFile(settingsPath) ?? ''), {
    [settingsKey]: { foreground: '#333333ff', [fullKey]: '#aabbccdd' },
  })
})

await test('a color without a row of its own renders the page anew', async () => {
  const { webview } = await open()
  await writeByHand({ ...before, 'no.such.color': '#abcdef' })
  assert.equal(webview.renderCount, 1 + 1)
  assert.deepEqual(webview.postedList, [])
})

await test('a theme with its first own color is announced', async () => {
  const { webview } = await open()
  await writeByHand({ ...before, '[Abyss]': { foreground: '#abcdef' } })
  const warning = message.warning.themeOnly(['Abyss'])
  assert.ok(webview.html.includes(escapeHtml(warning)))
})

await test('a palette that appeared makes the panel read-only', async () => {
  const { webview } = await open()
  fake.writeFile(`/work/${palettePath}`, '')
  await fake.announceSetting(settingsKey)
  assert.match(webview.html, /data-read-only="true"/v)
})

await test('other settings change nothing', async () => {
  const { webview } = await open()
  writeColor({})
  await fake.announceSetting('editor.fontSize')
  assert.deepEqual(webview.postedList, [])
})

await test('a closed panel and the sample stay as they are', async () => {
  const panel = await open()
  panel.dispose()
  await writeByHand({})
  assert.deepEqual(panel.webview.postedList, [])
  fake.setSetting({ key: 'dataSource', value: 'mock' })
  fake.writeFile(`${fake.hostPath}/color/customizations/mock.json`, '{}')
  const { webview } = await open()
  await writeByHand(before)
  assert.deepEqual(webview.postedList, [])
})
