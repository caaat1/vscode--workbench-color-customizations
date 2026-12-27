import { type CommitMode, commitModeList } from '../mode.ts'

export function isCommitMode(value: unknown): value is CommitMode {
  return commitModeList.some((mode) => mode === value)
}
