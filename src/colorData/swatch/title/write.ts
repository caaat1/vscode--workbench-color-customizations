import { message } from '../../../message.ts'

type SwatchKind = 'default' | 'invalid' | 'set' | 'unset'

const opaque = 0xff
const percent = 100
const radix = 16
const {
  page: { row },
} = message
const { swatch: text } = row

function writeOpacity(alpha: string): string {
  const byte = Number.parseInt(alpha, radix)
  if (byte === opaque) {
    return ''
  }
  return text.transparent(Math.floor((byte * percent) / opaque))
}

export function writeSwatchTitle(kind: SwatchKind, alpha: string): string {
  if (kind === 'set') {
    return writeOpacity(alpha)
  }
  if (kind === 'default') {
    return text.default
  }
  if (kind === 'invalid') {
    return text.invalid
  }
  return text.unset
}
