import {
  registry,
  registryMeta,
} from '@fibber/workbench-color-customizations-hwb/registry'

import {
  getColorCustomizationsScope,
  getColorModel,
  getCommitMode,
  getDataSourceMode,
  getImmediateDebounceMs,
  getSettingTarget,
} from '../../colorData/settings.ts'
import { message } from '../../message.ts'
import type { ColorBranchesContent } from '../content.ts'
import { listTheme } from '../theme/list.ts'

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
    colorModel: getColorModel(),
    commitMode: getCommitMode(),
    headingTitle: readHeadingTitle(readOnlyReason),
    immediateDebounceMs: getImmediateDebounceMs(),
    isReadOnly: readOnlyReason !== undefined,
    registry,
    registryMeta,
    settingTarget: {
      colorModel: getSettingTarget('colorModel'),
      commitMode: getSettingTarget('commitMode'),
    },
    source,
    warning: listWarning(source, readOnlyReason),
  }
}
