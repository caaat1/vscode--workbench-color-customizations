import type { ColorModel } from '../../../colorData/model.ts'
import { pageColorByte } from '../byte.ts'
import { writePageColorByte } from '../byte/write.ts'
import { convertPageColorHslToRgb } from '../hsl/to/rgb.ts'
import { convertPageColorHwbToRgb } from '../hwb/to/rgb.ts'
import { pageColorPercent } from '../percent.ts'
import type { PageColorPosition } from '../position.ts'
import type { PageColorTriple } from '../triple.ts'

function convertTriple(
  triple: PageColorTriple,
  colorModel: ColorModel
): PageColorTriple {
  if (colorModel === 'hsl') {
    return convertPageColorHslToRgb(triple)
  }
  if (colorModel === 'hwb') {
    return convertPageColorHwbToRgb(triple)
  }
  return triple
}

function readAlpha(alpha: number, colorModel: ColorModel): number {
  if (colorModel === 'hex') {
    return alpha
  }
  return (alpha / pageColorPercent) * pageColorByte.max
}

export function writePageColorPosition(
  [first = 0, second = 0, third = 0, alpha = 0]: PageColorPosition,
  colorModel: ColorModel
): string {
  return [
    ...convertTriple([first, second, third], colorModel),
    readAlpha(alpha, colorModel),
  ]
    .map((each) => writePageColorByte(each))
    .join('')
}
