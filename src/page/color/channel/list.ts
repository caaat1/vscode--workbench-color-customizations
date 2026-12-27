import type { ColorRepresentation } from '../../../colorData/representation.ts'
import { message } from '../../../message.ts'
import { pageColorByte } from '../byte.ts'
import type { PageColorChannel } from '../channel.ts'
import { pageColorHue } from '../hue.ts'
import { pageColorPercent } from '../percent.ts'

type ChannelText = Readonly<{ letter: string; name: string }>

const {
  page: { row },
} = message
const { channel: text } = row

function buildByte(channel: ChannelText): PageColorChannel {
  return { ...channel, max: pageColorByte.max, unit: '' }
}

function buildPercent(channel: ChannelText): PageColorChannel {
  return { ...channel, max: pageColorPercent, unit: '%' }
}

function listRgb(): readonly PageColorChannel[] {
  return [buildByte(text.red), buildByte(text.green), buildByte(text.blue)]
}

function listPolar(
  second: ChannelText,
  third: ChannelText
): readonly PageColorChannel[] {
  return [
    { ...text.hue, max: pageColorHue.full, unit: '°' },
    buildPercent(second),
    buildPercent(third),
    buildPercent(text.alpha),
  ]
}

export function listPageColorChannel(
  representation: ColorRepresentation
): readonly PageColorChannel[] {
  if (representation === 'hsl') {
    return listPolar(text.saturation, text.lightness)
  }
  if (representation === 'hwb') {
    return listPolar(text.whiteness, text.blackness)
  }
  if (representation === 'rgb') {
    return [...listRgb(), buildPercent(text.alpha)]
  }
  return [...listRgb(), buildByte(text.alpha)]
}
