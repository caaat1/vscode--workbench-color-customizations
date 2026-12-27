import { Uri, workspace } from 'vscode'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

import { message } from '../../message.ts'

import { readFileIfPresent } from './file.ts'

type SettingsTarget = Readonly<{
  folder: Readonly<Uri> | undefined
  path: readonly string[]
  uri: Readonly<Uri>
}>

const untitledScheme = 'untitled'

function findSettingsTarget(): SettingsTarget | undefined {
  const { workspaceFile, workspaceFolders } = workspace
  if (workspaceFile?.scheme === untitledScheme) {
    return undefined
  }
  if (workspaceFile !== undefined) {
    return { folder: undefined, path: ['settings'], uri: workspaceFile }
  }
  const folder = workspaceFolders?.at(0)?.uri
  if (folder === undefined) {
    return undefined
  }
  const uri = Uri.joinPath(folder, '.vscode', 'settings.json')
  return { folder, path: [], uri }
}

function readMissingReason(): string {
  if (workspace.workspaceFile === undefined) {
    return message.error.folderMissing
  }
  return message.error.workspaceUntitled
}

async function findPalette(): Promise<string | undefined> {
  const folder = findSettingsTarget()?.folder
  if (folder === undefined) {
    return undefined
  }
  const uri = Uri.joinPath(folder, ...palettePath.split('/'))
  if ((await readFileIfPresent(uri)) === undefined) {
    return undefined
  }
  return palettePath
}

export { findPalette, findSettingsTarget, readMissingReason }
export type { SettingsTarget }
