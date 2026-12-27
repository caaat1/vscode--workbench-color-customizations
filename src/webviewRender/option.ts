import type { Registry, RegistryMeta } from '@fibber/hwb-workbench/registry'

import type { CommitMode } from '../colorData/commit/mode.ts'
import type { ColorRepresentation } from '../colorData/representation.ts'
import type { SettingChoice } from '../colorData/setting/choice.ts'
import type { SettingTarget } from '../colorData/setting/target.ts'

export type ColorEditorOption = Readonly<{
  about: string
  commitMode: CommitMode
  cspSource: string
  headingTitle: string | undefined
  immediateDebounceMs: number
  isReadOnly: boolean
  logoSource: string
  registry: Registry
  registryMeta: RegistryMeta
  representation: ColorRepresentation
  scriptSource: string
  settingTarget: Readonly<Record<SettingChoice['key'], SettingTarget>>
  source: unknown
  styleSource: readonly string[]
  warning: string | undefined
}>
