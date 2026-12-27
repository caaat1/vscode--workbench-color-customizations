import {
  type ColorRepresentation,
  colorRepresentationList,
} from '../representation.ts'

export function isColorRepresentation(
  value: unknown
): value is ColorRepresentation {
  return colorRepresentationList.some((each) => each === value)
}
