import type { ColorModel } from '../../../colorData/model.ts'
import { pageColorByte } from '../byte.ts'
import { readPageColorByte } from '../byte/read.ts'
import { pageColorPercent } from '../percent.ts'
import type { PageColorPosition } from '../position.ts'
import { convertPageColorRgbToHsl } from '../rgb/to/hsl.ts'
import { convertPageColorRgbToHwb } from '../rgb/to/hwb.ts'
import type { PageColorTriple } from '../triple.ts'

const alphaIndex = 3
const blueIndex = 2

function convertRgb(
  rgb: PageColorTriple,
  colorModel: ColorModel
): PageColorTriple {
  if (colorModel === 'hsl') {
    return convertPageColorRgbToHsl(rgb)
  }
  if (colorModel === 'hwb') {
    return convertPageColorRgbToHwb(rgb)
  }
  return rgb
}

export function readPageColorPosition(
  hex: string,
  colorModel: ColorModel
): PageColorPosition {
  const rgb: PageColorTriple = [
    readPageColorByte(hex, 0),
    readPageColorByte(hex, 1),
    readPageColorByte(hex, blueIndex),
  ]
  const alpha = readPageColorByte(hex, alphaIndex)
  if (colorModel === 'hex') {
    return [...rgb, alpha]
  }
  return [
    ...convertRgb(rgb, colorModel),
    (alpha / pageColorByte.max) * pageColorPercent,
  ]
}
