import type { Registry, RegistryMeta } from '@fibber/hwb-workbench/registry'

import type { CommitMode } from '../colorData/commit/mode.ts'
import type { CommitModeTarget } from '../colorData/commit/mode/target.ts'

export type ColorEditorOption = Readonly<{
  commitMode: CommitMode
  commitModeTarget: CommitModeTarget
  cspSource: string
  immediateDebounceMs: number
  isReadOnly: boolean
  logoSource: string
  registry: Registry
  registryMeta: RegistryMeta
  scriptSource: string
  source: unknown
  styleSource: readonly string[]
  warning: string | undefined
}>
