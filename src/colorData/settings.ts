import { workspace } from 'vscode'

import { readRecord } from '../record/read.ts'

import type { CommitMode } from './commit/mode.ts'

type DataSourceMode = 'live' | 'mock'
type ColorCustomizationsScope = 'unset' | 'userOnly' | 'workspace'

const defaultImmediateDebounceMs = 300
const section = 'workbench-color-customizations'

function getDataSourceMode(): DataSourceMode {
  if (workspace.getConfiguration(section).get('dataSource') === 'live') {
    return 'live'
  }
  return 'mock'
}

function getCommitMode(): CommitMode {
  const value = workspace.getConfiguration(section).get('commitMode')
  if (value === 'onBlurOrEnter') {
    return value
  }
  return 'immediate'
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
}
export type { ColorCustomizationsScope, DataSourceMode }
