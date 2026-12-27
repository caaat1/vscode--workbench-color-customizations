import type { ColorRepresentation } from '../representation.ts'

import { isColorRepresentation } from './is.ts'

export function readColorRepresentation(value: unknown): ColorRepresentation {
  if (isColorRepresentation(value)) {
    return value
  }
  return 'hex'
}
