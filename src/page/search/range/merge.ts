import type { PageSearchRange } from '../range.ts'

export function mergePageSearchRange(
  rangeList: readonly PageSearchRange[]
): readonly PageSearchRange[] {
  const merged: PageSearchRange[] = []
  const sorted = rangeList.toSorted((left, right) => left.start - right.start)
  for (const range of sorted) {
    const last = merged.at(-1)
    if (last === undefined || range.start > last.end) {
      merged.push(range)
    } else {
      merged[merged.length - 1] = {
        end: Math.max(last.end, range.end),
        start: last.start,
      }
    }
  }
  return merged
}
