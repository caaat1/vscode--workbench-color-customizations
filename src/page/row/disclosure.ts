import { pageDisclosureMs } from '../disclosure/duration.ts'
import { readPageMotionDuration } from '../motion/duration/read.ts'

const openClass = 'open'

export class PageRowDisclosure {
  #animation: Animation | undefined

  readonly #item: HTMLElement

  public constructor(item: HTMLElement) {
    this.#item = item
  }

  public show(isOpen: boolean): undefined {
    const from = this.#readHeight()
    this.#animation?.cancel()
    this.#animation = undefined
    this.#toggle(isOpen)
    const to = this.#readHeight()
    const duration = readPageMotionDuration(pageDisclosureMs)
    if (duration === 0 || from === to) {
      return
    }

    this.#toggle(true)
    this.#move([from, to], duration, isOpen)
  }

  #move(
    height: readonly string[],
    duration: number,
    isOpen: boolean
  ): undefined {
    this.#animation = this.#item.animate(
      height.map((each) => ({ height: each, overflow: 'clip' })),
      { duration, easing: 'ease-out' }
    )
    this.#animation.addEventListener('finish', () => {
      this.#toggle(isOpen)
    })
  }

  #readHeight(): string {
    return getComputedStyle(this.#item).height
  }

  #toggle(isOpen: boolean): undefined {
    this.#item.classList.toggle(openClass, isOpen)
  }
}
