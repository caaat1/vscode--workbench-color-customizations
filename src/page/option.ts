import type { CommitMode } from '../colorData/commit/mode.ts'

export type PageOption = Readonly<{
  commitMode: CommitMode
  saveDelayMs: number
  isReadOnly: boolean
}>
