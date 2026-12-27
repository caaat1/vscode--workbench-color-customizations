import { commands, window } from 'vscode'

import { writeAbout } from './about/write.ts'
import { readColorBranchesContent } from './colorBranchesPanel/content/read.ts'
import {
  type ChangedLeaf,
  listChangedLeaf,
} from './colorBranchesPanel/leaf/changed/list.ts'
import { ColorBranchesSource } from './colorBranchesPanel/source.ts'
import { ColorBranchesView } from './colorBranchesPanel/view.ts'
import { getDataSourceMode, saveSetting } from './colorData/settings.ts'
import type { SettingChoice } from './colorData/setting/choice.ts'
import { readErrorText } from './error/text/read.ts'
import type { ExtensionHost } from './extension/host.ts'
import { message as shownText } from './message.ts'
import { type WebviewMessage, isWebviewMessage } from './webviewMessage.ts'

type PanelTask = () => Promise<undefined>

type RequestMessage = Exclude<
  WebviewMessage,
  Readonly<{ fullKey: string }> | SettingChoice
>

type PanelHost = Pick<ExtensionHost, 'extension' | 'extensionUri'>

async function runTask(
  task: PanelTask,
  writeFailure: (reason: string) => string
): Promise<undefined> {
  try {
    await task()
  } catch (error) {
    await window.showErrorMessage(writeFailure(readErrorText(error)))
  }
}

function readTitle(): string {
  if (getDataSourceMode() === 'mock') {
    return shownText.panel.title.mock
  }
  return shownText.panel.title.live
}

export class ColorBranchesPanel {
  readonly #host: PanelHost

  readonly #source: ColorBranchesSource

  readonly #view: ColorBranchesView

  public constructor(host: PanelHost) {
    this.#host = host
    this.#source = new ColorBranchesSource(host)
    this.#view = new ColorBranchesView(host, async (message) => {
      await this.#receive(message)
    })
  }

  public async open(): Promise<undefined> {
    await runTask(async () => {
      await this.#source.load()
      this.#view.show(readTitle())
      this.#render()
    }, shownText.error.loadFailed)
  }

  public async refresh(): Promise<undefined> {
    if (this.#view.isOpen && getDataSourceMode() !== 'mock') {
      await runTask(async () => {
        const { readOnlyReason } = this.#source
        const changed = listChangedLeaf(await this.#source.refresh())
        if (
          changed === undefined ||
          readOnlyReason !== this.#source.readOnlyReason
        ) {
          this.#render()
        } else {
          await this.#showChanged(changed)
        }
      }, shownText.error.loadFailed)
    }
  }

  async #answer(command: RequestMessage['command']): Promise<undefined> {
    switch (command) {
      case 'aboutRequested': {
        await this.#showAbout()
        return
      }
      case 'exportRequested': {
        await this.#exportToClipboard()
        return
      }
      case 'helpRequested': {
        await commands.executeCommand('extension.open', this.#host.extension.id)
        return
      }
      case 'importRequested': {
        await runTask(async () => {
          await this.#importFromClipboard()
        }, shownText.error.importFailed)
        return
      }
      case 'settingsRequested': {
        await commands.executeCommand(
          'workbench.action.openSettings',
          `@ext:${this.#host.extension.id}`
        )
      }
    }
  }

  async #exportToClipboard(): Promise<undefined> {
    await this.#source.exportToClipboard()
    await window.showInformationMessage(shownText.information.exported)
  }

  async #importFromClipboard(): Promise<undefined> {
    await this.#source.importFromClipboard()
    this.#render()
    await window.showInformationMessage(shownText.information.imported)
  }

  async #handle(message: WebviewMessage): Promise<undefined> {
    switch (message.command) {
      case 'leafEdited': {
        await runTask(async () => {
          await this.#source.edit(message.fullKey, message.hex)
        }, shownText.error.saveFailed)
        return
      }
      case 'leafRemoved': {
        await runTask(async () => {
          await this.#remove(message.fullKey)
        }, shownText.error.removeFailed)
        return
      }
      case 'settingChosen': {
        await runTask(async () => {
          await saveSetting(message)
        }, shownText.error.settingFailed)
        return
      }
      case 'aboutRequested':
      case 'exportRequested':
      case 'helpRequested':
      case 'importRequested':
      case 'settingsRequested': {
        await this.#answer(message.command)
      }
    }
  }

  async #receive(message: unknown): Promise<undefined> {
    if (this.#view.isOpen && isWebviewMessage(message)) {
      await this.#handle(message)
    }
  }

  async #remove(fullKey: string): Promise<undefined> {
    const inherited = await this.#source.remove(fullKey)
    if (inherited === undefined) {
      return
    }

    await this.#view.showLeaf(fullKey, inherited)
    await window.showInformationMessage(shownText.information.fromUser(fullKey))
  }

  #render(): undefined {
    this.#view.render(
      readColorBranchesContent(this.#source.value, this.#source.readOnlyReason),
      this.#writeAbout()
    )
  }

  async #showAbout(): Promise<undefined> {
    await window.showInformationMessage(this.#writeAbout())
  }

  async #showChanged(changed: readonly ChangedLeaf[]): Promise<undefined> {
    await Promise.all(
      changed
        .filter(({ fullKey }) => !this.#source.isSaving(fullKey))
        .map(async ({ fullKey, value }) => {
          await this.#view.showLeaf(fullKey, value)
        })
    )
  }

  #writeAbout(): string {
    return writeAbout(this.#host.extension.packageJSON)
  }
}
