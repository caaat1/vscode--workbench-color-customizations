import type { CommitMode } from '../commit/mode.ts'
import type { ColorModel } from '../model.ts'

export type SettingChoice =
  | Readonly<{ key: 'colorModel'; value: ColorModel }>
  | Readonly<{ key: 'commitMode'; value: CommitMode }>
