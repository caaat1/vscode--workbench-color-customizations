import type { ColorRepresentation } from '../../../colorData/representation.ts'
import { pageColorByte } from '../byte.ts'
import { writePageColorByte } from '../byte/write.ts'
import { convertPageColorHslToRgb } from '../hsl/to/rgb.ts'
import { convertPageColorHwbToRgb } from '../hwb/to/rgb.ts'
import { pageColorPercent } from '../percent.ts'
import type { PageColorPosition } from '../position.ts'
import type { PageColorTriple } from '../triple.ts'

function convertTriple(
  triple: PageColorTriple,
  representation: ColorRepresentation
): PageColorTriple {
  if (representation === 'hsl') {
    return convertPageColorHslToRgb(triple)
  }
  if (representation === 'hwb') {
    return convertPageColorHwbToRgb(triple)
  }
  return triple
}

function readAlpha(alpha: number, representation: ColorRepresentation): number {
  if (representation === 'hex') {
    return alpha
  }
  return (alpha / pageColorPercent) * pageColorByte.max
}

export function writePageColorPosition(
  [first = 0, second = 0, third = 0, alpha = 0]: PageColorPosition,
  representation: ColorRepresentation
): string {
  return [
    ...convertTriple([first, second, third], representation),
    readAlpha(alpha, representation),
  ]
    .map((each) => writePageColorByte(each))
    .join('')
}
