import type { PageColorChannel } from '../color/channel.ts'
import { requirePageElement } from '../element/require.ts'

type PageRowSlotListener = Readonly<{
  leave: () => undefined
  moveNumber: (value: number) => undefined
  moveSlider: (value: number) => undefined
  release: () => undefined
  restore: () => undefined
}>

export class PageRowSlot {
  readonly #letter: HTMLElement

  readonly #number: HTMLInputElement

  readonly #slider: HTMLInputElement

  readonly #unit: HTMLElement

  public constructor(item: HTMLElement) {
    this.#letter = requirePageElement('.channel-letter', HTMLElement, item)
    this.#number = requirePageElement('.channel-number', HTMLInputElement, item)
    this.#slider = requirePageElement('.slider', HTMLInputElement, item)
    this.#unit = requirePageElement('.channel-unit', HTMLElement, item)
  }

  public disable(): undefined {
    this.#number.disabled = true
    this.#slider.disabled = true
  }

  public label({ letter, max, name, unit }: PageColorChannel): undefined {
    this.#letter.textContent = letter
    this.#letter.title = name
    this.#unit.textContent = unit
    for (const input of [this.#number, this.#slider]) {
      input.ariaLabel = name
      input.max = String(max)
    }
  }

  public showNumber(value: number): undefined {
    this.#number.value = String(Math.round(value))
  }

  public showSlider(value: number): undefined {
    this.#slider.value = String(value)
  }

  public watch(listener: PageRowSlotListener): undefined {
    this.#slider.addEventListener('input', () => {
      listener.moveSlider(this.#slider.valueAsNumber)
    })
    this.#slider.addEventListener('change', listener.release)
    this.#number.addEventListener('input', () => {
      const { max, valueAsNumber: value } = this.#number
      if (!Number.isNaN(value)) {
        listener.moveNumber(Math.min(Math.max(value, 0), Number(max)))
      }
    })
    this.#number.addEventListener('blur', listener.leave)
    for (const input of [this.#number, this.#slider]) {
      input.addEventListener('keydown', ({ key }) => {
        if (key === 'Enter') {
          input.blur()
        } else if (key === 'Escape') {
          listener.restore()
        }
      })
    }
  }
}
