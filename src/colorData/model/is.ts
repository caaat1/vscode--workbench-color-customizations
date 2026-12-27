import { type ColorModel, colorModelList } from '../model.ts'

export function isColorModel(value: unknown): value is ColorModel {
  return colorModelList.some((each) => each === value)
}
