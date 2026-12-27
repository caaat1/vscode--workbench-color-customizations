import type { ColorModel } from '../model.ts'

import { isColorModel } from './is.ts'

export function readColorModel(value: unknown): ColorModel {
  if (isColorModel(value)) {
    return value
  }
  return 'hex'
}
