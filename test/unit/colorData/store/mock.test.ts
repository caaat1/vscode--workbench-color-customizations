import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import { loadMockColorData } from '../../../../src/colorData/store/mock.ts'
import { fake } from '../../../fake/vscode/control.ts'

const mockPath = `${fake.hostPath}/color/customizations/mock.json`

afterEach(() => {
  fake.reset()
})

await test('the sample is read as the file has it', async () => {
  const data = { 'editor.foreground': '#ff0000ff', nested: { deep: 1 } }
  fake.writeFile(mockPath, JSON.stringify(data))
  assert.deepEqual(await loadMockColorData(fake.createHost()), data)
})
