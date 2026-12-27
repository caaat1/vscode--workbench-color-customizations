import { isRecord } from '../../record/is.ts'
import { readRecord } from '../../record/read.ts'

const themePattern = /\[(?<theme>[^\[\]]+)\]/gv

export function listTheme(source: unknown): readonly string[] {
  return Object.entries(readRecord(source))
    .filter(([key, value]) => key.startsWith('[') && isRecord(value))
    .flatMap(([key]) => key.matchAll(themePattern).toArray())
    .map(({ groups }) => groups?.['theme'] ?? '')
}
