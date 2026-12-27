import { readColorOpacity } from '../../colorData/opacity/read.ts'
import { writeSwatchTitle } from '../../colorData/swatch/title/write.ts'
import { readPageColorByte } from '../color/byte/read.ts'
import { writePageColorByte } from '../color/byte/write.ts'
import { formatPageColor } from '../color/format.ts'
import type { ColorRepresentation } from '../../colorData/representation.ts'
import { listPageElement } from '../element/list.ts'
import { requirePageElement } from '../element/require.ts'

import type { PageRowExact, PageRowSnapshot } from './snapshot.ts'
import { readPageRowPlaceholder } from './placeholder/read.ts'
import type { PageRowValue } from './value.ts'
import { readPageRowValue } from './value/read.ts'

const blackRgb = '000000'
const { length: alphaStart } = blackRgb

function readAlpha(value: PageRowValue): string {
  if (value.kind === 'set') {
    return value.hex.slice(alphaStart)
  }
  return ''
}

export class PageRowField {
  #exact: PageRowExact | undefined

  readonly #input: HTMLInputElement

  readonly #item: HTMLElement

  #representation: ColorRepresentation = 'hex'

  readonly #slider: readonly HTMLInputElement[]

  readonly #swatch: HTMLElement

  public constructor(item: HTMLElement) {
    this.#item = item
    this.#input = requirePageElement('.rgb-input', HTMLInputElement, item)
    this.#slider = listPageElement('.slider', HTMLInputElement, item)
    this.#swatch = requirePageElement('.swatch', HTMLElement, item)
  }

  get #unsetAlpha(): string {
    return this.#input.dataset['unsetAlpha'] ?? ''
  }

  public copySlider(): undefined {
    const hex = this.#slider
      .map(({ value }) => writePageColorByte(Number(value)))
      .join('')
    this.#write(hex)
    this.showValue()
  }

  public format(): undefined {
    const value = this.readValue()
    if (value.kind === 'set') {
      this.#write(value.hex)
    }
  }

  public readValue(): PageRowValue {
    const { value: text } = this.#input
    if (this.#exact?.text === text) {
      return { hex: this.#exact.hex, kind: 'set' }
    }
    return readPageRowValue(text, this.#unsetAlpha)
  }

  public restore({ exact, text }: PageRowSnapshot): undefined {
    this.#exact = exact
    this.#input.value = text
    this.format()
    this.showSlider()
  }

  public shake(): undefined {
    this.#input.classList.remove('shake')
    this.#input.getBoundingClientRect()
    this.#input.classList.add('shake')
  }

  public showRepresentation(representation: ColorRepresentation): undefined {
    this.#representation = representation
    this.#input.placeholder = readPageRowPlaceholder(representation)
    if (document.activeElement !== this.#input) {
      this.format()
    }
  }

  public showSlider(): undefined {
    const value = this.readValue()
    if (value.kind === 'set') {
      this.#moveSlider(value.hex)
    }
  }

  public showValue(): PageRowValue {
    const value = this.readValue()
    this.#showKind(value.kind)
    this.#showOpacity(value)
    if (value.kind === 'set') {
      this.#swatch.style.setProperty('--swatch-color', `#${value.hex}`)
    } else {
      this.#swatch.style.removeProperty('--swatch-color')
    }
    if (value.kind === 'default' || value.kind === 'unset') {
      this.#moveSlider(blackRgb + this.#unsetAlpha)
    }
    return value
  }

  public takeSnapshot(): PageRowSnapshot {
    return { exact: this.#exact, text: this.#input.value }
  }

  public write(text: string): undefined {
    this.#input.value = text
  }

  #moveSlider(hex: string): undefined {
    for (const [index, slider] of this.#slider.entries()) {
      slider.value = String(readPageColorByte(hex, index))
    }
  }

  #showKind(kind: PageRowValue['kind']): undefined {
    const isInvalid = kind === 'invalid'
    this.#input.classList.toggle('invalid', isInvalid)
    this.#item.classList.toggle('default', kind === 'default')
    this.#item.classList.toggle('unset', isInvalid || kind === 'unset')
  }

  #showOpacity(value: PageRowValue): undefined {
    const alpha = readAlpha(value)
    this.#swatch.title = writeSwatchTitle(value.kind, alpha)
    if (this.#item.dataset['opacity'] !== undefined) {
      this.#item.dataset['opacity'] = readColorOpacity(alpha)
    }
  }

  #write(hex: string): undefined {
    const text = formatPageColor(hex, this.#representation)
    this.#exact = { hex, text }
    this.#input.value = text
  }
}
