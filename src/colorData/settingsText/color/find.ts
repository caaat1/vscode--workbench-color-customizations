import { parse } from 'jsonc-parser'
import { settingsKey } from '@fibber/workbench-color-customizations-hwb/settings'

import type { UnknownRecord } from '../../../record.ts'
import { isRecord } from '../../../record/is.ts'
import { readRecord } from '../../../record/read.ts'

export function findSettingsColor(
  text: string,
  path: readonly string[]
): UnknownRecord | undefined {
  let node: unknown = parse(text)
  for (const key of [...path, settingsKey]) {
    const property = new Map(Object.entries(readRecord(node)))
    node = property.get(key)
  }
  if (isRecord(node)) {
    return node
  }
  return undefined
}
