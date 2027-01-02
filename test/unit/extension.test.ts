import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

import { panelType } from '../../src/colorBranchesPanel/type.ts'
import { activate } from '../../src/extension.ts'
import { message } from '../../src/message.ts'
import { renderWarningHtml } from '../../src/webviewRender/warning.ts'
import { fake } from '../fake/vscode/control.ts'

const paletteFile = `/work/${palettePath}`
const editId = 'workbench-color-customizations.editWorkbenchColorCustomizations'

function isWarned(): boolean {
  const warning = renderWarningHtml(
    message.warning.paletteReadOnly(palettePath)
  )
  return fake.panelList.at(-1)?.webview.html.includes(warning) ?? false
}

async function openInFolder(): Promise<undefined> {
  fake.setWorkspace({ folder: '/work' })
  await activate(fake.createHost())
  await fake.runCommand(editId)
}

afterEach(() => {
  fake.reset()
})

await test('the edit command is registered, its disposable handed over', async () => {
  const disposable: unknown[] = []
  await activate({ ...fake.createHost(), subscriptions: disposable })
  assert.deepEqual(fake.commandList, [editId])
  const watcherCount = 3
  assert.equal(disposable.length, fake.commandList.length + 1 + watcherCount)
})

await test('the edit command opens the panel on the live colors', async () => {
  await activate(fake.createHost())
  await fake.runCommand(editId)
  assert.deepEqual(
    fake.panelList.map(({ title }) => title),
    [message.panel.title.live]
  )
})

await test('a start closes the panel an earlier run left open', async () => {
  fake.openWebviewTab(`mainThreadWebview-${panelType}`)
  const other = fake.openWebviewTab('mainThreadWebview-markdown.preview')
  await activate(fake.createHost())
  assert.deepEqual(fake.tabList, [other])
})

await test('an open panel follows a palette that comes', async () => {
  await openInFolder()
  assert.ok(!isWarned())
  fake.writeFile(paletteFile, '')
  await fake.announceFile('create', paletteFile)
  assert.ok(isWarned())
})

await test('an open panel follows a palette that goes', async () => {
  fake.writeFile(paletteFile, '')
  await openInFolder()
  assert.ok(isWarned())
  fake.removeFile(paletteFile)
  await fake.announceFile('delete', paletteFile)
  assert.ok(!isWarned())
})
