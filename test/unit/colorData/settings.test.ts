import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'

import {
  getColorCustomizationsScope,
  getCommitMode,
  getDataSourceMode,
  getSaveDelayMs,
} from '../../../src/colorData/settings.ts'
import packageJson from '../../../package.json' with { type: 'json' }
import { fake } from '../../fake/vscode/control.ts'

const defaultMs = 300
const chosenMs = 750
const earlierMs = 900
const red = { 'editor.foreground': '#ff0000' }
const colorSetting = { key: 'colorCustomizations', section: 'workbench' }

afterEach(() => {
  fake.reset()
})

await test('the data source is live unless mock is set', () => {
  assert.equal(getDataSourceMode(), 'live')
  fake.setSetting({ key: 'dataSource', value: 'mock' })
  assert.equal(getDataSourceMode(), 'mock')
  fake.setSetting({ key: 'dataSource', value: 'garbage' })
  assert.equal(getDataSourceMode(), 'live')
})

await test('the manifest offers the same default data source', () => {
  const { contributes } = packageJson
  const { configuration } = contributes
  const { properties } = configuration
  const { 'workbench-color-customizations.dataSource': source } = properties
  assert.equal(source.default, getDataSourceMode())
})

await test('the commit mode is immediate unless onBlurOrEnter is set', () => {
  assert.equal(getCommitMode(), 'immediate')
  fake.setSetting({ key: 'commitMode', value: 'onBlurOrEnter' })
  assert.equal(getCommitMode(), 'onBlurOrEnter')
  fake.setSetting({ key: 'commitMode', value: 'garbage' })
  assert.equal(getCommitMode(), 'immediate')
})

await test('the save delay is 300 ms when unset', () => {
  assert.equal(getSaveDelayMs(), defaultMs)
})

await Promise.all(
  [0, chosenMs].map(async (value) => {
    await test(`a save delay of ${String(value)} ms is taken as it is`, () => {
      fake.setSetting({ key: 'saveDelay', value })
      assert.equal(getSaveDelayMs(), value)
    })
  })
)

await Promise.all(
  [-1, 'fast'].map(async (value) => {
    await test(`a save delay of ${String(value)} falls back to 300 ms`, () => {
      fake.setSetting({ key: 'saveDelay', value })
      assert.equal(getSaveDelayMs(), defaultMs)
    })
  })
)

await test('the save delay is still read under its earlier name', () => {
  fake.setSetting({ key: 'immediateDebounceMs', value: earlierMs })
  assert.equal(getSaveDelayMs(), earlierMs)
})

await test('the save delay wins over its earlier name', () => {
  fake.setSetting({
    key: 'immediateDebounceMs',
    target: 'workspace',
    value: earlierMs,
  })
  fake.setSetting({ key: 'saveDelay', value: chosenMs })
  assert.equal(getSaveDelayMs(), chosenMs)
})

await test('the manifest offers the same default save delay', () => {
  const { contributes } = packageJson
  const { configuration } = contributes
  const { properties } = configuration
  const { 'workbench-color-customizations.saveDelay': delay } = properties
  assert.equal(delay.default, getSaveDelayMs())
})

await test('the scope is unset when no colors were ever written', () => {
  assert.equal(getColorCustomizationsScope(), 'unset')
})

await test('the scope is userOnly when only the user has colors', () => {
  fake.setSetting({ ...colorSetting, value: red })
  assert.equal(getColorCustomizationsScope(), 'userOnly')
})

await Promise.all(
  (['workspace', 'workspaceFolder'] as const).map(async (target) => {
    await test(`the scope is workspace when the ${target} has colors`, () => {
      fake.setSetting({ ...colorSetting, target, value: red })
      assert.equal(getColorCustomizationsScope(), 'workspace')
    })
  })
)

await test('workspace colors win over those of the user', () => {
  fake.setSetting({ ...colorSetting, value: { foreground: '#111111' } })
  fake.setSetting({ ...colorSetting, target: 'workspace', value: red })
  assert.equal(getColorCustomizationsScope(), 'workspace')
})
