import type { ColorRepresentation } from '../../../colorData/representation.ts'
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
  representation: ColorRepresentation
): PageColorTriple {
  if (representation === 'hsl') {
    return convertPageColorRgbToHsl(rgb)
  }
  if (representation === 'hwb') {
    return convertPageColorRgbToHwb(rgb)
  }
  return rgb
}

export function readPageColorPosition(
  hex: string,
  representation: ColorRepresentation
): PageColorPosition {
  const rgb: PageColorTriple = [
    readPageColorByte(hex, 0),
    readPageColorByte(hex, 1),
    readPageColorByte(hex, blueIndex),
  ]
  const alpha = readPageColorByte(hex, alphaIndex)
  if (representation === 'hex') {
    return [...rgb, alpha]
  }
  return [
    ...convertRgb(rgb, representation),
    (alpha / pageColorByte.max) * pageColorPercent,
  ]
}
