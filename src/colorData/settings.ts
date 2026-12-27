import { ConfigurationTarget, workspace } from 'vscode'

import { readRecord } from '../record/read.ts'

import type { CommitMode } from './commit/mode.ts'
import { readCommitMode } from './commit/mode/read.ts'
import type { ColorRepresentation } from './representation.ts'
import { readColorRepresentation } from './representation/read.ts'
import type { SettingChoice } from './setting/choice.ts'
import type { SettingTarget } from './setting/target.ts'

type DataSourceMode = 'live' | 'mock'
type ColorCustomizationsScope = 'unset' | 'userOnly' | 'workspace'

const defaultImmediateDebounceMs = 300
const section = 'workbench-color-customizations'

function getDataSourceMode(): DataSourceMode {
  if (workspace.getConfiguration(section).get('dataSource') === 'mock') {
    return 'mock'
  }
  return 'live'
}

function getCommitMode(): CommitMode {
  return readCommitMode(workspace.getConfiguration(section).get('commitMode'))
}

function getRepresentation(): ColorRepresentation {
  return readColorRepresentation(
    workspace.getConfiguration(section).get('representation')
  )
}

function getSettingTarget(key: SettingChoice['key']): SettingTarget {
  const inspected = workspace.getConfiguration(section).inspect(key)
  if (inspected?.workspaceValue === undefined) {
    return 'user'
  }
  return 'workspace'
}

function findSettingScope(key: SettingChoice['key']): ConfigurationTarget {
  if (getSettingTarget(key) === 'workspace') {
    return ConfigurationTarget.Workspace
  }
  return ConfigurationTarget.Global
}

async function saveSetting({ key, value }: SettingChoice): Promise<undefined> {
  await workspace
    .getConfiguration(section)
    .update(key, value, findSettingScope(key))
}

function getImmediateDebounceMs(): number {
  const value = workspace.getConfiguration(section).get('immediateDebounceMs')
  if (typeof value === 'number' && value >= 0) {
    return value
  }
  return defaultImmediateDebounceMs
}

function getColorCustomizationsScope(): ColorCustomizationsScope {
  const inspected = workspace
    .getConfiguration('workbench')
    .inspect('colorCustomizations')
  if (
    inspected?.workspaceValue !== undefined ||
    inspected?.workspaceFolderValue !== undefined
  ) {
    return 'workspace'
  }
  if (inspected?.globalValue === undefined) {
    return 'unset'
  }
  return 'userOnly'
}

function findUserColor(fullKey: string): string | undefined {
  const inspected = workspace
    .getConfiguration('workbench')
    .inspect('colorCustomizations')
  const color = new Map(Object.entries(readRecord(inspected?.globalValue)))
  const value = color.get(fullKey)
  if (typeof value === 'string') {
    return value
  }
  return undefined
}

export {
  findUserColor,
  getColorCustomizationsScope,
  getCommitMode,
  getDataSourceMode,
  getImmediateDebounceMs,
  getRepresentation,
  getSettingTarget,
  saveSetting,
}
export type { ColorCustomizationsScope, DataSourceMode }
