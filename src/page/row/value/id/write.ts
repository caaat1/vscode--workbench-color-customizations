import type { PageRowValue } from '../../value.ts'

export function writePageRowValueId(value: PageRowValue): string {
  if (value.kind === 'set') {
    return value.hex
  }
  return value.kind
}
