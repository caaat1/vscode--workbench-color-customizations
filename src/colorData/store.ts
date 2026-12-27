import type { ExtensionHost } from '../extension/host.ts'
import { message } from '../message.ts'

import type { ColorChange } from './change.ts'
import { findUserColor, getDataSourceMode } from './settings.ts'
import { saveLiveColorData } from './store/live.ts'
import { loadLiveColorData } from './store/live/load.ts'
import { loadMockColorData } from './store/mock.ts'
import {
  findPalette,
  findSettingsTarget,
  readMissingReason,
} from './store/target.ts'

type StoreHost = Pick<ExtensionHost, 'extensionUri'>

async function loadColorData(host: StoreHost): Promise<unknown> {
  if (getDataSourceMode() === 'live') {
    return await loadLiveColorData()
  }
  return await loadMockColorData(host)
}

async function saveColorData(change: ColorChange): Promise<undefined> {
  if (getDataSourceMode() === 'live') {
    await saveLiveColorData(change)
  }
}

async function findReadOnlyReason(): Promise<string | undefined> {
  if (getDataSourceMode() === 'mock') {
    return undefined
  }
  if (findSettingsTarget() === undefined) {
    return message.warning.unsavable(readMissingReason())
  }
  const palette = await findPalette()
  if (palette === undefined) {
    return undefined
  }
  return message.warning.paletteReadOnly(palette)
}

function findInheritedColor(fullKey: string): string | undefined {
  if (getDataSourceMode() === 'live') {
    return findUserColor(fullKey)
  }
  return undefined
}

export { findInheritedColor, findReadOnlyReason, loadColorData, saveColorData }
