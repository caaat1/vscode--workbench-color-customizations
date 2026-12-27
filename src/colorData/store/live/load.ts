import { workspace } from 'vscode'

import type { UnknownRecord } from '../../../record.ts'
import { readRecord } from '../../../record/read.ts'
import { cutByteMark } from '../../settingsText/byteMark/cut.ts'
import { findSettingsColor } from '../../settingsText/color/find.ts'
import { readFileIfPresent } from '../file.ts'
import { findSettingsTarget } from '../target.ts'

async function findSavedColor(): Promise<UnknownRecord | undefined> {
  const target = findSettingsTarget()
  if (target === undefined) {
    return undefined
  }
  const byte = await readFileIfPresent(target.uri)
  const { text } = cutByteMark(Buffer.from(byte ?? []).toString('utf8'))
  return findSettingsColor(text, target.path)
}

export async function loadLiveColorData(): Promise<UnknownRecord> {
  const saved = await findSavedColor()
  const inspected = workspace
    .getConfiguration('workbench')
    .inspect('colorCustomizations')
  return {
    ...readRecord(inspected?.defaultValue),
    ...readRecord(inspected?.globalValue),
    ...readRecord(saved ?? inspected?.workspaceValue),
  }
}
