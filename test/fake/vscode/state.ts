import type { FakePanel } from './panel.ts'
import type { FakeSettingValue } from './setting.ts'
import type { FakeTab } from './tab/input.ts'
import type { Uri } from './uri.ts'

type FakeWorkspace = Readonly<{
  dirty?: Readonly<Uri>
  file?: Readonly<Uri>
  folder?: Readonly<Uri>
}>

type FakeConfigListener = (
  event: Readonly<{ affectsConfiguration: (section: string) => boolean }>
) => unknown

type FakeFileEvent = 'create' | 'delete'

type FakeFileListener = Readonly<{
  event: FakeFileEvent
  glob: string
  run: () => unknown
}>

class FakeState {
  static #current: FakeState | undefined

  public clipboard = ''

  public readonly commandMap = new Map<string, () => unknown>()

  public readonly configListenerSet = new Set<FakeConfigListener>()

  public readonly errorList: string[] = []

  public readonly executedList: (readonly string[])[] = []

  public readonly fileListenerSet = new Set<FakeFileListener>()

  public readonly fileMap = new Map<string, string>()

  public readonly folderSet = new Set<string>()

  public readonly informationList: string[] = []

  public readonly panelList: FakePanel[] = []

  public readonly settingMap = new Map<string, FakeSettingValue>()

  public tabList: readonly FakeTab[] = []

  public workspace: FakeWorkspace = {}

  public static get current(): FakeState {
    FakeState.#current ??= new FakeState()
    return FakeState.#current
  }

  public static reset(): undefined {
    FakeState.#current = new FakeState()
  }
}

export { FakeState }
export type { FakeConfigListener, FakeFileEvent, FakeWorkspace }
