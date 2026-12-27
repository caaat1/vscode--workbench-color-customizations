import type { CommitMode } from '../commit/mode.ts'
import type { ColorRepresentation } from '../representation.ts'

export type SettingChoice =
  | Readonly<{ key: 'commitMode'; value: CommitMode }>
  | Readonly<{ key: 'representation'; value: ColorRepresentation }>
