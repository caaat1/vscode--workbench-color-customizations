import type {
  Registry,
  RegistryMeta,
} from '@fibber/workbench-color-customizations-hwb/registry'

import type { CommitMode } from '../colorData/commit/mode.ts'
import type { ColorModel } from '../colorData/model.ts'
import type { SettingChoice } from '../colorData/setting/choice.ts'
import type { SettingTarget } from '../colorData/setting/target.ts'

export type ColorEditorOption = Readonly<{
  about: string
  commitMode: CommitMode
  cspSource: string
  headingTitle: string | undefined
  immediateDebounceMs: number
  isReadOnly: boolean
  registry: Registry
  registryMeta: RegistryMeta
  colorModel: ColorModel
  scriptSource: string
  settingTarget: Readonly<Record<SettingChoice['key'], SettingTarget>>
  source: unknown
  styleSource: readonly string[]
  warning: readonly string[]
}>
