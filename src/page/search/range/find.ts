import type { PageSearchRange } from '../range.ts'

type PageSearchName = Readonly<{ path: string; start: number }>

const separator = '.'

function findTailStart(path: string, query: string): number {
  if (!path.endsWith(separator)) {
    return -1
  }
  const first = Math.max(0, path.length - query.length + 1)
  for (let start = first; start < path.length; start += 1) {
    if (query.startsWith(path.slice(start))) {
      return start
    }
  }
  return -1
}

export function findPageSearchRange(
  { path, start }: PageSearchName,
  query: string
): PageSearchRange | undefined {
  const text = path.toLowerCase()
  const whole = text.indexOf(query, Math.max(0, start - query.length + 1))
  if (whole !== -1) {
    return {
      end: whole + query.length - start,
      start: Math.max(whole - start, 0),
    }
  }
  const tail = findTailStart(text, query)
  if (tail === -1) {
    return undefined
  }
  return { end: path.length - start, start: Math.max(tail - start, 0) }
}
