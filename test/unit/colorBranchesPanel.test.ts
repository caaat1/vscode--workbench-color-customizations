import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'
import { env } from 'vscode'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'
import { registryMeta } from '@fibber/workbench-color-customizations-hwb/registry'
import { settingsKey } from '@fibber/workbench-color-customizations-hwb/settings'

import { ColorBranchesPanel } from '../../src/colorBranchesPanel.ts'
import { getCommitMode } from '../../src/colorData/settings.ts'
import { escapeHtml } from '../../src/html/escape.ts'
import { message } from '../../src/message.ts'
import { readRecord } from '../../src/record/read.ts'
import { renderWarningHtml } from '../../src/webviewRender/warning.ts'
import { fake } from '../fake/vscode/control.ts'
import type { FakePanel } from '../fake/vscode/panel.ts'

type SampleView = Readonly<{
  webview: Readonly<Pick<FakePanel['webview'], 'receive'>>
}>

type OpenedPanel = Readonly<{ editor: ColorBranchesPanel; panel: FakePanel }>

const settingsPath = '/work/.vscode/settings.json'
const mockPath = `${fake.hostPath}/color/customizations/mock.json`
const mockColor = {
  foreground: '#e0e0e0ff',
  'statusBar.background': '#123456ff',
}
const edit = {
  command: 'leafEdited',
  fullKey: 'statusBar.background',
  hex: 'aabbccdd',
}
const removal = { command: 'leafRemoved', fullKey: 'statusBar.background' }

function readPanel(): FakePanel {
  const panel = fake.panelList.at(-1)
  assert.ok(panel !== undefined, 'no panel was opened')
  return panel
}

async function readMock({ webview }: SampleView): Promise<object> {
  await webview.receive({ command: 'exportRequested' })
  return readRecord(JSON.parse(await env.clipboard.readText()))
}

function assertErrorStart(start: string): undefined {
  const { errorList } = fake
  assert.ok(errorList.every((text) => text.startsWith(start)))
}

function assertShown(html: string, text: string): undefined {
  assert.ok(html.includes(escapeHtml(text)), text)
}

function setLive(): undefined {
  fake.setSetting({ key: 'dataSource', value: 'live' })
}

function openLiveFolder({
  user,
  workspace,
}: Readonly<{ user: string; workspace?: string }>): undefined {
  const { fullKey } = removal
  const setting = { key: 'colorCustomizations', section: 'workbench' }
  setLive()
  fake.setWorkspace({ folder: '/work' })
  fake.setSetting({ ...setting, value: { [fullKey]: user } })
  if (workspace === undefined) {
    return
  }
  const value = { [fullKey]: workspace }
  fake.setSetting({ ...setting, target: 'workspace', value })
  fake.writeFile(settingsPath, JSON.stringify({ [settingsKey]: value }))
}

async function openPanel(packageJson?: unknown): Promise<OpenedPanel> {
  fake.writeFile(mockPath, JSON.stringify(mockColor))
  const editor = new ColorBranchesPanel(fake.createHost(packageJson))
  await editor.open()
  return { editor, panel: readPanel() }
}

beforeEach(() => {
  fake.setSetting({ key: 'dataSource', value: 'mock' })
})

afterEach(() => {
  fake.reset()
})

await test('a failed load shows an error and opens no panel', async () => {
  const editor = new ColorBranchesPanel(fake.createHost())
  await editor.open()
  assert.equal(fake.panelList.length, 0)
  assert.equal(fake.errorList.length, 1)
  assertErrorStart(message.error.loadFailed(''))
})

await test('the first open makes one panel and renders it once', async () => {
  const { panel } = await openPanel()
  assert.equal(fake.panelList.length, 1)
  assert.equal(panel.title, message.panel.title.mock)
  assert.equal(
    panel.iconPath?.path,
    `${fake.hostPath}/public/image/logo/hueRing.svg`
  )
  assert.equal(panel.webview.listenerCount, 1)
  assert.equal(panel.webview.renderCount, 1)
})

await test('the page loads its script from the bundle folder', async () => {
  const { panel } = await openPanel()
  const folder = `file://${fake.hostPath}/out/page`
  assert.ok(panel.webview.html.includes(`src="${folder}/script.js"`))
  const root = panel.option.localResourceRoots ?? []
  assert.ok(root.map(String).includes(folder))
})

await test('the page is kept alive while another tab is in front', async () => {
  const { panel } = await openPanel()
  assert.equal(panel.option.retainContextWhenHidden, true)
})

await test('opening again shows the same panel, rendered anew', async () => {
  const { editor, panel } = await openPanel()
  await editor.open()
  assert.equal(fake.panelList.length, 1)
  assert.equal(panel.revealCount, 1)
  assert.equal(panel.webview.listenerCount, 1)
  assert.equal(panel.webview.renderCount, 1 + 1)
})

await test('opening after closing makes a new panel', async () => {
  const { editor, panel } = await openPanel()
  panel.dispose()
  await editor.open()
  assert.equal(fake.panelList.length, 1 + 1)
  assert.notEqual(readPanel(), panel)
})

await test('an unknown message does nothing', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({ command: 'bogus' })
  assert.deepEqual(fake.informationList, [])
  assert.deepEqual(fake.errorList, [])
  assert.equal(panel.webview.renderCount, 1)
})

await test('a message to a closed panel does nothing', async () => {
  openLiveFolder({ user: '#28131D' })
  const { panel } = await openPanel()
  panel.dispose()
  await panel.webview.receive(edit)
  assert.deepEqual(fake.informationList, [])
  assert.deepEqual(fake.errorList, [])
  assert.equal(fake.readFile(settingsPath), undefined)
})

await test('an edited color is saved without rendering again', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive(edit)
  assert.deepEqual(await readMock(panel), {
    ...mockColor,
    'statusBar.background': '#aabbccdd',
  })
  assert.deepEqual(fake.errorList, [])
  assert.equal(panel.webview.renderCount, 1)
})

await test('a color not set before is added', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({
    ...edit,
    fullKey: 'statusBar.foreground',
    hex: '00000011',
  })
  assert.deepEqual(await readMock(panel), {
    ...mockColor,
    'statusBar.foreground': '#00000011',
  })
})

await test('default is stored bare, whatever its case', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({ ...edit, hex: 'DEFAULT' })
  assert.deepEqual(await readMock(panel), {
    ...mockColor,
    'statusBar.background': 'default',
  })
})

await test('an invalid color is ignored in silence', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({ ...edit, hex: 'not-a-color' })
  assert.deepEqual(fake.informationList, [])
  assert.deepEqual(fake.errorList, [])
  assert.deepEqual(await readMock(panel), mockColor)
})

await test('a failed save shows an error', async () => {
  setLive()
  const { panel } = await openPanel()
  await panel.webview.receive(edit)
  assert.deepEqual(fake.errorList, [
    message.error.saveFailed(message.error.folderMissing),
  ])
})

await test('the sample is never changed, and opens fresh', async () => {
  const { editor, panel } = await openPanel()
  await panel.webview.receive(edit)
  assert.equal(fake.readFile(mockPath), JSON.stringify(mockColor))
  await editor.open()
  assert.deepEqual(await readMock(panel), mockColor)
})

await test('with no folder open the panel says so and is read-only', async () => {
  setLive()
  const { panel } = await openPanel()
  const { error: text, warning } = message
  assert.match(panel.webview.html, /data-read-only="true"/v)
  assertShown(panel.webview.html, warning.unsavable(text.folderMissing))
})

await test('an unsaved workspace is read-only, its folder untouched', async () => {
  setLive()
  fake.setWorkspace({ folder: '/work', untitled: '1555503116870' })
  const { panel } = await openPanel()
  const { error: text, warning } = message
  assert.match(panel.webview.html, /data-read-only="true"/v)
  assertShown(panel.webview.html, warning.unsavable(text.workspaceUntitled))
  await panel.webview.receive(edit)
  assert.equal(fake.readFile(settingsPath), undefined)
  assert.deepEqual(fake.errorList, [text.saveFailed(text.workspaceUntitled)])
})

await test('colors for one theme only are announced', async () => {
  setLive()
  fake.setWorkspace({ folder: '/work' })
  fake.setSetting({
    key: 'colorCustomizations',
    section: 'workbench',
    target: 'workspace',
    value: { '[Abyss][*Light*]': { foreground: '#fff' }, foreground: '#000' },
  })
  const { panel } = await openPanel()
  const warning = message.warning.themeOnly(['Abyss', '*Light*'])
  assertShown(panel.webview.html, warning)
  assert.match(panel.webview.html, /data-read-only="false"/v)
})

await test('two quick edits are both saved', async () => {
  const { panel } = await openPanel()
  await Promise.all([
    panel.webview.receive(edit),
    panel.webview.receive({
      ...edit,
      fullKey: 'statusBar.foreground',
      hex: '00000011',
    }),
  ])
  assert.deepEqual(await readMock(panel), {
    ...mockColor,
    'statusBar.background': '#aabbccdd',
    'statusBar.foreground': '#00000011',
  })
})

await test('a palette is ignored while the colors are mock', async () => {
  fake.writeFile(`/work/${palettePath}`, '')
  fake.setWorkspace({ folder: '/work' })
  const { panel } = await openPanel()
  assert.match(panel.webview.html, /data-read-only="false"/v)
})

await test('a palette opens the live colors read-only', async () => {
  fake.writeFile(`/work/${palettePath}`, '')
  fake.setWorkspace({ folder: '/work' })
  setLive()
  const { panel } = await openPanel()
  const warning = renderWarningHtml(
    message.warning.paletteReadOnly(palettePath)
  )
  assert.match(panel.webview.html, /data-read-only="true"/v)
  assert.ok(panel.webview.html.includes(warning))
  await panel.webview.receive(edit)
  const reason = message.error.paletteSource(palettePath)
  assert.deepEqual(fake.errorList, [message.error.saveFailed(reason)])
})

await test('the tab of live colors names the setting alone', async () => {
  fake.setWorkspace({ folder: '/work' })
  setLive()
  const { panel } = await openPanel()
  assert.equal(panel.title, message.panel.title.live)
})

await test('the title says where live colors are saved', async () => {
  fake.setWorkspace({ folder: '/work' })
  setLive()
  const { panel } = await openPanel()
  const title = escapeHtml(message.page.headingTitle)
  assert.ok(panel.webview.html.includes(`<h2 title="${title}">`))
})

await test('the title promises no saving of the mock colors', async () => {
  const { panel } = await openPanel()
  assert.ok(panel.webview.html.includes('<h2>'))
})

await test('the title promises no saving where a palette rules', async () => {
  fake.writeFile(`/work/${palettePath}`, '')
  fake.setWorkspace({ folder: '/work' })
  setLive()
  const { panel } = await openPanel()
  assert.ok(panel.webview.html.includes('<h2>'))
})

await test('a removed color is gone', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive(removal)
  assert.deepEqual(await readMock(panel), { foreground: mockColor.foreground })
  assert.deepEqual(fake.errorList, [])
})

await test('removing a color of the User settings shows it again', async () => {
  openLiveFolder({ user: '#28131D' })
  const { panel } = await openPanel()
  await panel.webview.receive(removal)
  const { fullKey } = removal
  assert.deepEqual(panel.webview.postedList, [
    { command: 'leafShown', fullKey, text: '28131Dff' },
  ])
  assert.deepEqual(fake.informationList, [
    message.information.fromUser(fullKey),
  ])
  assert.deepEqual(fake.errorList, [])
  assert.equal(fake.readFile(settingsPath), undefined)
})

await test('removing an override brings the User color back', async () => {
  const { fullKey } = removal
  openLiveFolder({ user: 'default', workspace: '#fff' })
  const { panel } = await openPanel()
  await panel.webview.receive(removal)
  assert.deepEqual(panel.webview.postedList, [
    { command: 'leafShown', fullKey, text: 'default' },
  ])
  const written = readRecord(JSON.parse(fake.readFile(settingsPath) ?? ''))
  assert.deepEqual(written, { [settingsKey]: {} })
})

await test('a failed removal shows an error', async () => {
  setLive()
  const { panel } = await openPanel()
  await panel.webview.receive(removal)
  assert.deepEqual(fake.errorList, [
    message.error.removeFailed(message.error.folderMissing),
  ])
})

await test('About names the extension and the registry check', async () => {
  const { panel } = await openPanel({
    description: 'Test description',
    displayName: 'Shown name',
    version: '0.0.1',
  })
  await panel.webview.receive({ command: 'aboutRequested' })
  assert.deepEqual(fake.informationList, [
    'Shown name v0.0.1 — Test description\n' +
      `Color registry last verified: ${registryMeta.lastVerified} ` +
      `(VS Code ${registryMeta.source.version})`,
  ])
})

await test('the About item shows the same text as its tooltip', async () => {
  const { panel } = await openPanel({ displayName: 'named', version: '1.2.3' })
  await panel.webview.receive({ command: 'aboutRequested' })
  const text = fake.informationList.join('')
  assert.ok(text.startsWith(message.about.title('named', '1.2.3')))
  assert.ok(panel.webview.html.includes(`title="${escapeHtml(text)}"`))
})

await test('About does without a description and a version', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({ command: 'aboutRequested' })
  assert.deepEqual(fake.informationList, [
    'Workbench Color Editor v?\n' +
      `Color registry last verified: ${registryMeta.lastVerified} ` +
      `(VS Code ${registryMeta.source.version})`,
  ])
})

await test('an export copies the colors to the clipboard', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({ command: 'exportRequested' })
  assert.deepEqual(JSON.parse(await env.clipboard.readText()), mockColor)
  assert.deepEqual(fake.informationList, [message.information.exported])
})

await test('an import saves the clipboard and renders again', async () => {
  const { panel } = await openPanel()
  const imported = { 'statusBar.background': '#abcdef12' }
  await env.clipboard.writeText(JSON.stringify(imported))
  await panel.webview.receive({ command: 'importRequested' })
  assert.equal(panel.webview.renderCount, 1 + 1)
  assert.deepEqual(fake.informationList, [message.information.imported])
  assert.deepEqual(await readMock(panel), imported)
})

await test('an import of no JSON shows an error, saves nothing', async () => {
  const { panel } = await openPanel()
  await env.clipboard.writeText('not json')
  await panel.webview.receive({ command: 'importRequested' })
  const start = message.error.importFailed(message.error.importNoJson(''))
  assert.equal(fake.errorList.length, 1)
  assertErrorStart(start)
  assert.deepEqual(await readMock(panel), mockColor)
  assert.equal(panel.webview.renderCount, 1)
})

await test('an import that is not saved is not rendered', async () => {
  setLive()
  const { panel } = await openPanel()
  await env.clipboard.writeText('{ "statusBar.background": "#abcdef12" }')
  await panel.webview.receive({ command: 'importRequested' })
  assert.deepEqual(fake.errorList, [
    message.error.importFailed(message.error.folderMissing),
  ])
  assert.equal(panel.webview.renderCount, 1)
})

await test('help opens the page of the extension in VS Code', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({ command: 'helpRequested' })
  assert.deepEqual(fake.executedList, [['extension.open', fake.hostId]])
})

await test('all settings open in VS Code, filtered to this one', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive({ command: 'settingsRequested' })
  assert.deepEqual(fake.executedList, [
    ['workbench.action.openSettings', `@ext:${fake.hostId}`],
  ])
})

await test('a chosen colorModel is shown at the next opening', async () => {
  const { editor, panel } = await openPanel()
  await panel.webview.receive({
    command: 'settingChosen',
    key: 'colorModel',
    value: 'hsl',
  })
  await editor.open()
  assert.match(panel.webview.html, /data-color-model="hsl"/v)
})

const commitChoice = {
  command: 'settingChosen',
  key: 'commitMode',
  value: 'onBlurOrEnter',
}
const {
  page: { coverage: coverageText, setting: settingText },
} = message
const commitSetting = { key: 'commitMode', value: 'immediate' }

await test('a chosen commit mode goes into the User settings', async () => {
  const { panel } = await openPanel()
  await panel.webview.receive(commitChoice)
  assertShown(panel.webview.html, settingText.kept.user)
  assert.equal(fake.readSetting({ key: 'commitMode' }), 'onBlurOrEnter')
  assert.equal(getCommitMode(), 'onBlurOrEnter')
  assert.equal(panel.webview.renderCount, 1)
})

await test('a commit mode set in the workspace is changed there', async () => {
  const target = 'workspace'
  fake.setSetting(commitSetting)
  fake.setSetting({ ...commitSetting, target })
  const { panel } = await openPanel()
  await panel.webview.receive(commitChoice)
  assertShown(panel.webview.html, settingText.kept.workspace)
  assert.equal(fake.readSetting({ key: 'commitMode' }), 'immediate')
  assert.equal(fake.readSetting({ key: 'commitMode', target }), 'onBlurOrEnter')
})

await test('the panel names the VS Code version its list is from', async () => {
  const { panel } = await openPanel()
  const { lastVerified, source } = registryMeta
  assertShown(panel.webview.html, `(VS Code ${source.version})`)
  assertShown(panel.webview.html, coverageText.title(lastVerified))
})
