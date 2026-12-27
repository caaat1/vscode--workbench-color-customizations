import { isRecord } from '../../../record/is.ts'
import { isCommitMode } from '../../commit/mode/is.ts'
import { isColorRepresentation } from '../../representation/is.ts'
import type { SettingChoice } from '../choice.ts'

export function isSettingChoice(choice: unknown): choice is SettingChoice {
  if (!isRecord(choice)) {
    return false
  }
  const { key, value } = choice
  if (key === 'commitMode') {
    return isCommitMode(value)
  }
  return key === 'representation' && isColorRepresentation(value)
}
