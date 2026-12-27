import type { ColorOpacity } from '../opacity.ts'

const highestFine = 0xcc
const opaque = 0xff
const radix = 16

export function readColorOpacity(alpha: string): ColorOpacity {
  const byte = Number.parseInt(alpha, radix)
  if (byte === opaque) {
    return 'full'
  }
  if (byte > highestFine) {
    return 'near'
  }
  return 'fine'
}
