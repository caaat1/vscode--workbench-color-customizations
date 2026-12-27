import assert from 'node:assert/strict'
import { test } from 'node:test'

import { message } from '../../../../../src/message.ts'
import { writeBranchContent } from '../../../../../src/webviewRender/branch/content/write.ts'

const fitting = 16
const shown = 15

function listName(count: number): readonly string[] {
  return Array.from({ length: count })
    .keys()
    .map((index) => `name${String(index)}`)
    .toArray()
}

await test('a list that fits is given whole, a name on each line', () => {
  const name = listName(fitting)
  assert.equal(writeBranchContent(name), name.join('\n'))
})

await test('a longer list is cut and says how many are left', () => {
  const name = listName(fitting + 1)
  const line = [...name.slice(0, shown), message.page.tree.more(1 + 1)]
  assert.equal(writeBranchContent(name), line.join('\n'))
})

await test('a hint stands above the list', () => {
  assert.equal(writeBranchContent(['one'], 'Hint.'), 'Hint.\n\none')
})
