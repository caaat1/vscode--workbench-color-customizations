import { DEFAULT_COLOR_VALUE } from '../../default.ts'
import type { LeafColor } from '../../leaf.ts'

export function writeLeafText({
  alpha,
  isDefault,
  rgb,
}: Pick<LeafColor, 'alpha' | 'isDefault' | 'rgb'>): string {
  if (isDefault) {
    return DEFAULT_COLOR_VALUE
  }
  return rgb + alpha
}
