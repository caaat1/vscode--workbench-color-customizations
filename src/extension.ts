import { commands, workspace } from 'vscode'

import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'
import { settingsKey } from '@fibber/workbench-color-customizations-hwb/settings'

import { ColorBranchesPanel } from './colorBranchesPanel.ts'
import type { ExtensionHost } from './extension/host.ts'

const commandPrefix = 'workbench-color-customizations'

export function activate(host: ExtensionHost): undefined {
  const panel = new ColorBranchesPanel(host)
  async function refresh(): Promise<undefined> {
    await panel.refresh()
  }
  const paletteWatcher = workspace.createFileSystemWatcher(
    `**/${palettePath}`,
    false,
    true
  )
  host.subscriptions.push(
    commands.registerCommand(
      `${commandPrefix}.editWorkbenchColorCustomizations`,
      async () => {
        await panel.open()
      }
    ),
    workspace.onDidChangeConfiguration(async (event) => {
      if (event.affectsConfiguration(settingsKey)) {
        await refresh()
      }
    }),
    paletteWatcher,
    paletteWatcher.onDidCreate(refresh),
    paletteWatcher.onDidDelete(refresh)
  )
}
