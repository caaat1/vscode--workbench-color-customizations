import path from 'node:path'
import { Uri as HostUri } from 'vscode'

import type { ExtensionHost } from '../../../src/extension/host.ts'

import type { FakePanel } from './panel.ts'
import {
  type FakeSetting,
  type FakeSettingValue,
  writeSettingId,
} from './setting.ts'
import { type FakeFileEvent, FakeState } from './state.ts'
import { type FakeTab, FakeTabInputWebview } from './tab/input.ts'
import { Uri } from './uri.ts'

const anyFolder = '**'

type FakeWorkspacePath = Readonly<{
  dirty?: string
  file?: string
  folder?: string
  untitled?: string
}>

const hostId = 'fibber.test'
const hostPath = '/extension'

function createHost(packageJson: unknown = {}): ExtensionHost {
  return {
    extension: { id: hostId, packageJSON: packageJson },
    extensionUri: HostUri.file(hostPath),
    subscriptions: { push: () => 0 },
  }
}

function listFolder(folderPath: string): readonly string[] {
  return FakeState.current.fileMap
    .keys()
    .filter((each) => path.posix.dirname(each) === folderPath)
    .map((each) => path.posix.basename(each))
    .toArray()
}

function readFile(filePath: string): string | undefined {
  return FakeState.current.fileMap.get(filePath)
}

function readSetting(setting: Omit<FakeSetting, 'value'>): FakeSettingValue {
  return FakeState.current.settingMap.get(writeSettingId(setting))
}

function writeFile(filePath: string, text: string): undefined {
  FakeState.current.fileMap.set(filePath, text)
}

function setSetting(setting: FakeSetting): undefined {
  FakeState.current.settingMap.set(writeSettingId(setting), setting.value)
}

function findFile({
  file,
  untitled,
}: Pick<FakeWorkspacePath, 'file' | 'untitled'>): Uri | undefined {
  if (untitled !== undefined) {
    return Uri.untitled(untitled)
  }
  if (file !== undefined) {
    return Uri.file(file)
  }
  return undefined
}

function setWorkspace({
  dirty,
  folder,
  ...place
}: FakeWorkspacePath): undefined {
  const file = findFile(place)
  FakeState.current.workspace = {
    ...(dirty !== undefined && { dirty: Uri.file(dirty) }),
    ...(file !== undefined && { file }),
    ...(folder !== undefined && { folder: Uri.file(folder) }),
  }
}

async function announceSetting(changed: string): Promise<undefined> {
  await Promise.all(
    [...FakeState.current.configListenerSet].map(async (listener) => {
      await listener({
        affectsConfiguration: (section) => section === changed,
      })
    })
  )
}

async function announceFile(
  event: FakeFileEvent,
  filePath: string
): Promise<undefined> {
  await Promise.all(
    [...FakeState.current.fileListenerSet]
      .filter(
        (listener) =>
          listener.event === event &&
          filePath.endsWith(listener.glob.replace(anyFolder, ''))
      )
      .map(async ({ run }) => {
        await run()
      })
  )
}

function removeFile(filePath: string): undefined {
  FakeState.current.fileMap.delete(filePath)
}

function openWebviewTab(viewType: string): FakeTab {
  const tab = { input: new FakeTabInputWebview(viewType) }
  FakeState.current.tabList = [...FakeState.current.tabList, tab]
  return tab
}

async function runCommand(id: string): Promise<undefined> {
  const run = FakeState.current.commandMap.get(id)
  if (run === undefined) {
    throw new Error(`No command ${id}`)
  }
  await run()
}

export const fake = {
  announceFile,
  announceSetting,
  get commandList(): readonly string[] {
    return FakeState.current.commandMap.keys().toArray()
  },
  createHost,
  get errorList(): readonly string[] {
    return FakeState.current.errorList
  },
  get executedList(): readonly (readonly string[])[] {
    return FakeState.current.executedList
  },
  hostId,
  hostPath,
  get informationList(): readonly string[] {
    return FakeState.current.informationList
  },
  listFolder,
  openWebviewTab,
  get panelList(): readonly FakePanel[] {
    return FakeState.current.panelList
  },
  readFile,
  readSetting,
  removeFile,
  reset: (): undefined => {
    FakeState.reset()
  },
  runCommand,
  setSetting,
  setWorkspace,
  get tabList(): readonly FakeTab[] {
    return FakeState.current.tabList
  },
  writeFile,
}
