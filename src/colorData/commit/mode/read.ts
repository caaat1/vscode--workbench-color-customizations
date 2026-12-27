import type { CommitMode } from '../mode.ts'

import { isCommitMode } from './is.ts'

export function readCommitMode(value: unknown): CommitMode {
  if (isCommitMode(value)) {
    return value
  }
  return 'immediate'
}
