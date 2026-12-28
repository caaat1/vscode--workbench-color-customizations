import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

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
  activate(fake.createHost())
  await fake.runCommand(editId)
}

afterEach(() => {
  fake.reset()
})

await test('the edit command is registered, its disposable handed over', () => {
  const disposable: unknown[] = []
  activate({ ...fake.createHost(), subscriptions: disposable })
  assert.deepEqual(fake.commandList, [editId])
  const watcherCount = 3
  assert.equal(disposable.length, fake.commandList.length + 1 + watcherCount)
})

await test('the edit command opens the panel on the live colors', async () => {
  activate(fake.createHost())
  await fake.runCommand(editId)
  assert.deepEqual(
    fake.panelList.map(({ title }) => title),
    [message.panel.title.live]
  )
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
