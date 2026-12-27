import { message } from '../../../message.ts'
import type { ColorRepresentation } from '../../../colorData/representation.ts'

export function readPageRowPlaceholder(
  representation: ColorRepresentation
): string {
  if (representation === 'hsl') {
    return message.page.row.placeholder.hsl
  }
  if (representation === 'rgb') {
    return message.page.row.placeholder.rgb
  }
  return message.page.row.placeholder.hex
}
