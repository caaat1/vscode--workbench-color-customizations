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
import type { ColorBranchesContent } from '../content.ts'

function readWarning(palette: string | undefined): string | undefined {
  if (palette !== undefined) {
    return message.warning.paletteReadOnly(palette)
  }
  if (
    getDataSourceMode() === 'live' &&
    getColorCustomizationsScope() === 'userOnly'
  ) {
    return message.warning.userOnly
  }
  return undefined
}

function readHeadingTitle(palette: string | undefined): string | undefined {
  if (palette === undefined && getDataSourceMode() === 'live') {
    return message.page.headingTitle
  }
  return undefined
}

export function readColorBranchesContent(
  source: unknown,
  palette: string | undefined
): ColorBranchesContent {
  return {
    commitMode: getCommitMode(),
    headingTitle: readHeadingTitle(palette),
    immediateDebounceMs: getImmediateDebounceMs(),
    isReadOnly: palette !== undefined,
    registry,
    registryMeta,
    representation: getRepresentation(),
    settingTarget: {
      commitMode: getSettingTarget('commitMode'),
      representation: getSettingTarget('representation'),
    },
    source,
    warning: readWarning(palette),
  }
}
