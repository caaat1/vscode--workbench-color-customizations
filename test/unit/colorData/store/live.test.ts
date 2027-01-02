import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

import { saveLiveColorData } from '../../../../src/colorData/store/live.ts'
import { loadLiveColorData } from '../../../../src/colorData/store/live/load.ts'
import { findPalette } from '../../../../src/colorData/store/target.ts'
import { message } from '../../../../src/message.ts'
import { readRecord } from '../../../../src/record/read.ts'
import { compareText } from '../../../../src/text/compare.ts'
import { fake } from '../../../fake/vscode/control.ts'

const backupName = '.workbench-color-customization-backup'
const settingsPath = '/work/.vscode/settings.json'
const settingsBackup = `/work/.vscode/${backupName}`
const workspacePath = '/root/proj.code-workspace'
const workspaceBackup = `/root/${backupName}`
const rollingLimit = 3
const byteMark = 0xfe_ff

const plain = '{"original":true}'
const emptyWorkspace = '{"folders":[]}'
const commented = `{
  "workbench.colorCustomizations": {
    // mine
    "tab.border": "#000000ff" // beside
  }
}
`
const clock = { millisecond: 0, year: 1970 }
const change = { next: { foreground: '1' }, previous: {} }

function writeClock(): string {
  const millisecond = String(clock.millisecond).padStart(3, '0')
  return `${String(clock.year)}-01-01T00:00:00.${millisecond}Z`
}

function openFolder(text?: string): undefined {
  if (text !== undefined) {
    fake.writeFile(settingsPath, text)
  }
  fake.setWorkspace({ folder: '/work' })
}

function readJson(path: string): object {
  return readRecord(JSON.parse(fake.readFile(path) ?? ''))
}

function listBackup(folder: string): readonly string[] {
  return fake.listFolder(folder).filter((name) => name.endsWith('.json.backup'))
}

function listGenesis(folder: string): readonly string[] {
  return listBackup(folder).filter((name) => name.startsWith('genesis-'))
}

async function saveInTurn([
  value,
  ...rest
]: readonly string[]): Promise<undefined> {
  if (value === undefined) {
    return
  }
  clock.millisecond += 1
  await saveLiveColorData({ next: { foreground: value }, previous: {} })
  await saveInTurn(rest)
}

beforeEach(() => {
  clock.millisecond = 0
  clock.year = 1970
  mock.method(Date.prototype, 'toISOString', writeClock)
})

afterEach(() => {
  mock.restoreAll()
  fake.reset()
})

const colorSetting = { key: 'colorCustomizations', section: 'workbench' }

await test('without a folder the colors are the configured ones', async () => {
  assert.deepEqual(await loadLiveColorData(), {})
  fake.setSetting({ ...colorSetting, value: { foreground: '1' } })
  assert.deepEqual(await loadLiveColorData(), { foreground: '1' })
})

await test('the settings file is newer than the configuration', async () => {
  const value = { foreground: '#222222', 'tab.border': '#111111' }
  fake.setSetting({ ...colorSetting, value: { ...value, focusBorder: '#3' } })
  fake.setSetting({ ...colorSetting, target: 'workspace', value })
  openFolder(commented)
  assert.deepEqual(await loadLiveColorData(), {
    ...value,
    focusBorder: '#3',
    'tab.border': '#000000ff',
  })
})

await test('colors of a workspace file are read from it', async () => {
  const setting = { 'workbench.colorCustomizations': { foreground: '#4' } }
  fake.writeFile(workspacePath, JSON.stringify({ settings: setting }))
  fake.setWorkspace({ file: workspacePath, folder: '/work' })
  assert.deepEqual(await loadLiveColorData(), { foreground: '#4' })
})

await test('saving with nothing open is refused', async () => {
  await assert.rejects(async () => {
    await saveLiveColorData(change)
  }, new Error(message.error.folderMissing))
})

await test('an open folder gets its .vscode/settings.json written', async () => {
  openFolder(plain)
  await saveLiveColorData({
    next: { 'editor.foreground': '#ff0000ff' },
    previous: undefined,
  })
  assert.deepEqual(readJson(settingsPath), {
    original: true,
    'workbench.colorCustomizations': { 'editor.foreground': '#ff0000ff' },
  })
})

await test('comments and colors not edited stay as they are', async () => {
  openFolder(commented)
  await saveLiveColorData({
    next: { fromUser: '#1', 'tab.border': '#ffffffff' },
    previous: { fromUser: '#1', 'tab.border': '#000000ff' },
  })
  assert.equal(
    fake.readFile(settingsPath),
    commented.replace('#000000ff', '#ffffffff')
  )
})

await test('a byte mark at the start of the file is kept', async () => {
  const mark = String.fromCodePoint(byteMark)
  openFolder(mark + commented)
  await saveLiveColorData({
    next: { 'tab.border': '#ffffffff' },
    previous: { 'tab.border': '#000000ff' },
  })
  assert.equal(
    fake.readFile(settingsPath),
    mark + commented.replace('#000000ff', '#ffffffff')
  )
})

await test('a missing settings.json is made, with no backup', async () => {
  openFolder()
  await saveLiveColorData(change)
  assert.deepEqual(readJson(settingsPath), {
    'workbench.colorCustomizations': change.next,
  })
  assert.deepEqual(fake.listFolder(settingsBackup), [])
})

await test('an unchanged color writes and backs up nothing', async () => {
  openFolder('not even JSON')
  await saveLiveColorData({ next: change.next, previous: change.next })
  assert.equal(fake.readFile(settingsPath), 'not even JSON')
  assert.deepEqual(fake.listFolder(settingsBackup), [])
})

await test('broken settings are refused, untouched', async () => {
  openFolder('{ "a": ')
  await assert.rejects(
    async () => {
      await saveLiveColorData(change)
    },
    new Error(message.error.settingsInvalid('settings.json'))
  )
  assert.equal(fake.readFile(settingsPath), '{ "a": ')
})

await test('unsaved settings are refused, untouched', async () => {
  fake.writeFile(settingsPath, commented)
  fake.setWorkspace({ dirty: settingsPath, folder: '/work' })
  await assert.rejects(
    async () => {
      await saveLiveColorData(change)
    },
    new Error(message.error.settingsUnsaved('settings.json'))
  )
  assert.equal(fake.readFile(settingsPath), commented)
})

await test('a TypeScript palette makes the folder read-only', async () => {
  openFolder(commented)
  assert.equal(await findPalette(), undefined)
  fake.writeFile(`/work/${palettePath}`, '')
  assert.equal(await findPalette(), palettePath)
  await assert.rejects(
    async () => {
      await saveLiveColorData(change)
    },
    new Error(message.error.paletteSource(palettePath))
  )
  assert.equal(fake.readFile(settingsPath), commented)
})

await test('a palette in a folder leaves a workspace file alone', async () => {
  fake.writeFile(`/work/${palettePath}`, '')
  fake.setWorkspace({ file: workspacePath, folder: '/work' })
  assert.equal(await findPalette(), undefined)
})

await test('the palette is looked for at the path known to people', () => {
  assert.equal(palettePath, '.vscode/settings/workbench.colorCustomizations.ts')
})

await test('the first save alone keeps the file as it was before', async () => {
  openFolder(plain)
  await saveLiveColorData(change)
  const genesis = listGenesis(settingsBackup)
  assert.equal(genesis.length, 1)
  assert.equal(fake.readFile(`${settingsBackup}/${genesis.join('')}`), plain)
  clock.millisecond += 1
  await saveLiveColorData({ next: { foreground: '2' }, previous: change.next })
  assert.deepEqual(listGenesis(settingsBackup), genesis)
})

await test('Git is told to ignore the backups', async () => {
  openFolder(plain)
  await saveLiveColorData(change)
  assert.equal(fake.readFile(`${settingsBackup}/.gitignore`), '*\n')
  assert.ok(!listBackup(settingsBackup).includes('.gitignore'))
})

await test('no backup has a name that linters read', async () => {
  openFolder(plain)
  await saveInTurn(['0', '1'])
  assert.deepEqual(
    fake.listFolder(settingsBackup).filter((name) => name.endsWith('.json')),
    []
  )
})

await test('backups under their former names are renamed and count', async () => {
  const former = ['genesis-2020', '2021', '2022', '2023']
  for (const name of former) {
    fake.writeFile(`${settingsBackup}/${name}.json`, name)
  }
  clock.year = 2026
  openFolder(plain)
  await saveLiveColorData(change)
  assert.deepEqual(fake.listFolder(settingsBackup).toSorted(compareText), [
    '.gitignore',
    '2022.json.backup',
    '2023.json.backup',
    '2026-01-01T00-00-00-000Z.json.backup',
    'genesis-2020.json.backup',
  ])
  assert.equal(
    fake.readFile(`${settingsBackup}/genesis-2020.json.backup`),
    'genesis-2020'
  )
})

await test('only the three newest rolling backups are kept', async () => {
  openFolder(plain)
  await saveLiveColorData({ next: { foreground: '0' }, previous: {} })
  const oldest = listBackup(settingsBackup).find(
    (name) => !name.startsWith('genesis-')
  )
  await saveInTurn(['1', '2', '3', '4'])
  const backup = listBackup(settingsBackup)
  assert.equal(backup.length, rollingLimit + 1)
  assert.equal(listGenesis(settingsBackup).length, 1)
  assert.ok(oldest !== undefined && !backup.includes(oldest))
})

await test('a workspace file is written and backed up beside itself', async () => {
  fake.writeFile(workspacePath, emptyWorkspace)
  fake.setWorkspace({ file: workspacePath })
  await saveLiveColorData(change)
  assert.deepEqual(readJson(workspacePath), {
    folders: [],
    settings: { 'workbench.colorCustomizations': change.next },
  })
  const genesis = listGenesis(workspaceBackup)
  assert.equal(genesis.length, 1)
  assert.equal(
    fake.readFile(`${workspaceBackup}/${genesis.join('')}`),
    emptyWorkspace
  )
})

await test('a workspace file goes before the folders in it', async () => {
  fake.writeFile(workspacePath, emptyWorkspace)
  fake.writeFile(settingsPath, plain)
  fake.setWorkspace({ file: workspacePath, folder: '/work' })
  await saveLiveColorData(change)
  assert.equal(listBackup(workspaceBackup).length, rollingLimit - 1)
  assert.deepEqual(fake.listFolder(settingsBackup), [])
  assert.equal(fake.readFile(settingsPath), plain)
})
