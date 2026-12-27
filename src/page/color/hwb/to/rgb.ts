import { pageColorByte } from '../../byte.ts'
import { convertPageColorHslToRgb } from '../../hsl/to/rgb.ts'
import { clampPageColorNumber } from '../../number/clamp.ts'
import { pageColorPercent } from '../../percent.ts'
import type { PageColorTriple } from '../../triple.ts'

const half = 50

function readFraction(percent: number): number {
  return clampPageColorNumber(percent, pageColorPercent) / pageColorPercent
}

export function convertPageColorHwbToRgb([
  hue,
  whiteness,
  blackness,
]: PageColorTriple): PageColorTriple {
  const white = readFraction(whiteness)
  const total = white + readFraction(blackness)
  if (total >= 1) {
    const grey = (white / total) * pageColorByte.max
    return [grey, grey, grey]
  }
  const [red, green, blue] = convertPageColorHslToRgb([
    hue,
    pageColorPercent,
    half,
  ])
  const base = white * pageColorByte.max
  const share = 1 - total
  return [red * share + base, green * share + base, blue * share + base]
}
