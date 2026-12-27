import { executeCommand, registerCommand } from './vscode/command.ts'
import { readText, writeText } from './vscode/clipboard.ts'
import {
  createWebviewPanel,
  showErrorMessage,
  showInformationMessage,
} from './vscode/window.ts'

const commands = { executeCommand, registerCommand }

const environment = { clipboard: { readText, writeText } }

const window = {
  createWebviewPanel,
  showErrorMessage,
  showInformationMessage,
}

export { configTarget as ConfigurationTarget } from './vscode/configTarget.ts'
export { FileSystemError } from './vscode/fileSystem/error.ts'
export { fileType as FileType } from './vscode/fileType.ts'
export { Uri } from './vscode/uri.ts'
export { viewColumn as ViewColumn } from './vscode/viewColumn.ts'
export { workspace } from './vscode/workspace.ts'
export { commands, environment as env, window }
