import { pageColorByte } from '../../byte.ts'
import { pageColorPercent } from '../../percent.ts'
import type { PageColorTriple } from '../../triple.ts'

import { convertPageColorRgbToHsl } from './hsl.ts'

function readPercent(byte: number): number {
  return (byte / pageColorByte.max) * pageColorPercent
}

export function convertPageColorRgbToHwb(
  rgb: PageColorTriple
): PageColorTriple {
  const [hue] = convertPageColorRgbToHsl(rgb)
  return [
    hue,
    readPercent(Math.min(...rgb)),
    readPercent(pageColorByte.max - Math.max(...rgb)),
  ]
}
