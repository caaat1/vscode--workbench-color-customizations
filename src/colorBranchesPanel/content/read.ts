import { registry, registryMeta } from '@fibber/hwb-workbench/registry'

import {
  getColorCustomizationsScope,
  getCommitMode,
  getDataSourceMode,
  getImmediateDebounceMs,
  getRepresentation,
  getSettingTarget,
} from '../../colorData/settings.ts'
import { message } from '../../message.ts'
import { isRecord } from '../../record/is.ts'
import { readRecord } from '../../record/read.ts'
import type { ColorBranchesContent } from '../content.ts'

const themePattern = /\[(?<theme>[^\[\]]+)\]/gv

function listTheme(source: unknown): readonly string[] {
  return Object.entries(readRecord(source))
    .filter(([key, value]) => key.startsWith('[') && isRecord(value))
    .flatMap(([key]) => key.matchAll(themePattern).toArray())
    .map(({ groups }) => groups?.['theme'] ?? '')
}

function listWarning(
  source: unknown,
  readOnlyReason: string | undefined
): readonly string[] {
  const theme = listTheme(source)
  const warning: string[] = []
  if (readOnlyReason !== undefined) {
    warning.push(readOnlyReason)
  } else if (
    getDataSourceMode() === 'live' &&
    getColorCustomizationsScope() === 'userOnly'
  ) {
    warning.push(message.warning.userOnly)
  }
  if (theme.length > 0) {
    warning.push(message.warning.themeOnly(theme))
  }
  return warning
}

function readHeadingTitle(
  readOnlyReason: string | undefined
): string | undefined {
  if (readOnlyReason === undefined && getDataSourceMode() === 'live') {
    return message.page.headingTitle
  }
  return undefined
}

export function readColorBranchesContent(
  source: unknown,
  readOnlyReason: string | undefined
): ColorBranchesContent {
  return {
    commitMode: getCommitMode(),
    headingTitle: readHeadingTitle(readOnlyReason),
    immediateDebounceMs: getImmediateDebounceMs(),
    isReadOnly: readOnlyReason !== undefined,
    registry,
    registryMeta,
    representation: getRepresentation(),
    settingTarget: {
      commitMode: getSettingTarget('commitMode'),
      representation: getSettingTarget('representation'),
    },
    source,
    warning: listWarning(source, readOnlyReason),
  }
}
