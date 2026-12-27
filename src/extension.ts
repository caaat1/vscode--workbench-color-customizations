import { commands } from 'vscode'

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
    )
  )
}
