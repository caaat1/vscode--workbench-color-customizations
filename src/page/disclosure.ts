import { pageDisclosureMs } from './disclosure/duration.ts'
import { readPageMotionDuration } from './motion/duration/read.ts'
import { requirePageElement } from './element/require.ts'

type PageDisclosureOpened = (summary: HTMLElement, height: number) => undefined

type PageDisclosureOption = Readonly<{
  opened: PageDisclosureOpened
  settle: () => undefined
}>

class PageDisclosure {
  #animation: Animation | undefined

  readonly #content: HTMLElement

  readonly #details: HTMLElement

  readonly #opened: PageDisclosureOpened

  readonly #settle: () => undefined

  readonly #summary: HTMLElement

  #timer: number | undefined

  public constructor(
    details: HTMLElement,
    { opened, settle }: PageDisclosureOption
  ) {
    this.#details = details
    this.#opened = opened
    this.#settle = settle
    this.#summary = requirePageElement(':scope > summary', HTMLElement, details)
    this.#content = requirePageElement(
      ':scope > summary + *',
      HTMLElement,
      details
    )
  }

  public get isOpen(): boolean {
    return this.#details.hasAttribute('open')
  }

  public show(isOpen: boolean): undefined {
    this.#rest()
    this.#details.toggleAttribute('open', isOpen)
  }

  public watch(): undefined {
    this.#summary.addEventListener('click', (event) => {
      event.preventDefault()
      this.#toggle()
    })
  }

  #close(): undefined {
    this.#move(this.#content.getBoundingClientRect().height, 0, () => {
      this.#details.removeAttribute('open')
      this.#settle()
    })
  }

  #move(from: number, to: number, finish?: () => undefined): undefined {
    const duration = readPageMotionDuration(pageDisclosureMs)
    this.#animation = this.#content.animate(
      [{ height: `${String(from)}px` }, { height: `${String(to)}px` }],
      { duration, easing: 'ease-out', fill: 'forwards' }
    )
    this.#timer = setTimeout(() => {
      this.#rest()
      finish?.()
    }, duration)
  }

  #open(): undefined {
    this.#content.style.height = '0px'
    this.#details.setAttribute('open', '')
    this.#settle()
    const { scrollHeight } = this.#content
    this.#move(0, scrollHeight)
    this.#opened(this.#summary, scrollHeight)
  }

  #rest(): undefined {
    clearTimeout(this.#timer)
    this.#timer = undefined
    this.#animation?.cancel()
    this.#content.style.height = ''
    this.#content.style.overflow = ''
  }

  #toggle(): undefined {
    if (this.#timer !== undefined) {
      return
    }
    this.#content.style.overflow = 'hidden'
    if (this.isOpen) {
      this.#close()
    } else {
      this.#open()
    }
  }
}

export { PageDisclosure }
export type { PageDisclosureOpened }
