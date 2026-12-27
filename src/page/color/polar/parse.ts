import { readPageColorNumber } from '../number/read.ts'
import type { PageColorTriple } from '../triple.ts'

export function parsePageColorPolar(
  first: string,
  second: string,
  third: string
): PageColorTriple | undefined {
  const hue =
    readPageColorNumber(first, 'deg') ?? readPageColorNumber(first, '')
  const secondPercent = readPageColorNumber(second, '%')
  const thirdPercent = readPageColorNumber(third, '%')
  if (
    hue === undefined ||
    secondPercent === undefined ||
    thirdPercent === undefined
  ) {
    return undefined
  }
  return [hue, secondPercent, thirdPercent]
}
