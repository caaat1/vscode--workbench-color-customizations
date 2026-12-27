import { readColorOpacity } from '../../colorData/opacity/read.ts'
import { writeSwatchTitle } from '../../colorData/swatch/title/write.ts'
import { requirePageElement } from '../element/require.ts'

import { PageRowChannel } from './channel.ts'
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
  readonly #channel: PageRowChannel

  readonly #input: HTMLInputElement

  readonly #item: HTMLElement

  readonly #swatch: HTMLElement

  public constructor(item: HTMLElement) {
    this.#item = item
    this.#input = requirePageElement('.rgb-input', HTMLInputElement, item)
    this.#swatch = requirePageElement('.swatch', HTMLElement, item)
    this.#channel = new PageRowChannel(item, this.#readHex())
  }

  public get channel(): Pick<PageRowChannel, 'choose' | 'disable' | 'watch'> {
    return this.#channel
  }

  get #unsetAlpha(): string {
    return this.#input.dataset['unsetAlpha'] ?? ''
  }

  public copyChannel(): undefined {
    this.write(`#${this.#channel.writeHex()}`)
    this.showValue()
  }

  public format(): undefined {
    const value = this.readValue()
    if (value.kind === 'set') {
      this.write(`#${value.hex}`)
    }
  }

  public readText(): string {
    return this.#input.value
  }

  public readValue(text = this.readText()): PageRowValue {
    return readPageRowValue(text, this.#unsetAlpha)
  }

  public restore(text: string): undefined {
    this.write(text)
    this.format()
    this.showChannel()
  }

  public shake(): undefined {
    this.#input.classList.remove('shake')
    this.#input.getBoundingClientRect()
    this.#input.classList.add('shake')
  }

  public showChannel(): undefined {
    const value = this.readValue()
    if (value.kind === 'set') {
      this.#channel.show(value.hex)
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
      this.#channel.reset(this.#readHex())
    }
    return value
  }

  public write(text: string): undefined {
    this.#input.value = text
  }

  #readHex(): string {
    const value = this.readValue()
    if (value.kind === 'set') {
      return value.hex
    }
    return blackRgb + this.#unsetAlpha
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
}
