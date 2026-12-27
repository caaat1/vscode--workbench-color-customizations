import { listPageElement } from '../element/list.ts'
import { PagePress } from '../press.ts'

import { PageRowDisclosure } from './disclosure.ts'

const selector = '.entry.leaf'

export class PageRowOpener {
  readonly #disclosure = new Map(
    listPageElement(selector, HTMLElement).map((item) => [
      item,
      new PageRowDisclosure(item),
    ])
  )

  #focused: HTMLElement | undefined

  #opened: HTMLElement | undefined

  readonly #press = new PagePress(() => {
    queueMicrotask(() => {
      this.#show()
    })
  })

  public watch(): undefined {
    this.#press.watch()
    document.addEventListener('focusin', ({ target }) => {
      this.#focus(target)
    })
    document.addEventListener('focusout', ({ relatedTarget }) => {
      this.#focus(relatedTarget)
    })
  }

  #focus(target: unknown): undefined {
    this.#focused = undefined
    if (target instanceof HTMLElement && this.#isOpening(target)) {
      this.#focused = target.closest<HTMLElement>(selector) ?? undefined
    }
    this.#show()
  }

  #isOpening(target: HTMLElement): boolean {
    return !this.#disclosure.has(target) || target === this.#opened
  }

  #show(): undefined {
    if (this.#press.isHeld || this.#focused === this.#opened) {
      return
    }
    for (const item of [this.#opened, this.#focused]) {
      if (item !== undefined) {
        this.#disclosure.get(item)?.show(item === this.#focused)
      }
    }
    this.#opened = this.#focused
  }
}
