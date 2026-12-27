import {
  registry,
  writeRegistryId,
} from '@fibber/workbench-color-customizations-hwb/registry'

import type { ColorChange } from '../../colorData/change.ts'
import { readRecord } from '../../record/read.ts'
import { listTheme } from '../theme/list.ts'

function listNonStandardKey(source: unknown): readonly string[] {
  const known = new Set(
    registry.flatMap(([group, entry]) =>
      entry.map(({ name }) => writeRegistryId({ group, name }))
    )
  )
  return Object.entries(readRecord(source))
    .filter(([key, value]) => typeof value === 'string' && !known.has(key))
    .map(([key]) => key)
}

export function isShapeChanged({ next, previous }: ColorChange): boolean {
  const before = new Set(listNonStandardKey(previous))
  return (
    listTheme(next).join('\n') !== listTheme(previous).join('\n') ||
    listNonStandardKey(next).some((key) => !before.has(key))
  )
}
