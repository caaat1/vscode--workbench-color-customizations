import { commands, workspace } from 'vscode'

import { settingsKey } from '@fibber/hwb-workbench/settings'

import { ColorBranchesPanel } from './colorBranchesPanel.ts'
import type { ExtensionHost } from './extension/host.ts'

const commandPrefix = 'workbench-color-customizations'

export function activate(host: ExtensionHost): undefined {
  const panel = new ColorBranchesPanel(host)
  host.subscriptions.push(
    commands.registerCommand(
      `${commandPrefix}.editWorkbenchColorCustomizations`,
      async () => {
        await panel.open()
      }
    ),
    workspace.onDidChangeConfiguration(async (event) => {
      if (event.affectsConfiguration(settingsKey)) {
        await panel.refresh()
      }
    })
  )
}
