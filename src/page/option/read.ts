import { readCommitMode } from '../../colorData/commit/mode/read.ts'
import { requirePageElement } from '../element/require.ts'
import type { PageOption } from '../option.ts'

export function readPageOption(): PageOption {
  const { dataset } = requirePageElement('#color-editor', HTMLElement)
  return {
    commitMode: readCommitMode(dataset['commitMode']),
    isReadOnly: dataset['readOnly'] === 'true',
    saveDelayMs: Number(dataset['saveDelayMs']),
  }
}
