import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { activate } from '../../src/extension.ts'
import { message } from '../../src/message.ts'
import { fake } from '../fake/vscode/control.ts'

const editId = 'workbench-color-customizations.editWorkbenchColorCustomizations'

afterEach(() => {
  fake.reset()
})

await test('the edit command is registered, its disposable handed over', () => {
  const disposable: unknown[] = []
  activate({ ...fake.createHost(), subscriptions: disposable })
  assert.deepEqual(fake.commandList, [editId])
  assert.equal(disposable.length, fake.commandList.length + 1)
})

await test('the edit command opens the panel on the live colors', async () => {
  activate(fake.createHost())
  await fake.runCommand(editId)
  assert.deepEqual(
    fake.panelList.map(({ title }) => title),
    [message.panel.title.live]
  )
})
