import { requirePageElement } from '../element/require.ts'
import type { PagePress } from '../press.ts'

import type { PageScrollGlide } from './glide.ts'

type RevealPart = Readonly<{
  glide: Readonly<Pick<PageScrollGlide, 'start'>>
  press: Readonly<Pick<PagePress, 'isHeld'>>
}>

export class PageScrollReveal {
  readonly #footer = requirePageElement('.services', HTMLElement)

  #isWaiting = false

  readonly #masthead = requirePageElement('.page', HTMLElement)

  readonly #observer = new ResizeObserver(() => {
    this.#show()
  })

  readonly #part: RevealPart

  #row: HTMLElement | undefined

  public constructor(part: RevealPart) {
    this.#part = part
  }

  public release(): undefined {
    if (this.#isWaiting) {
      this.#show()
    }
  }

  public watch(): undefined {
    document.addEventListener('focusin', ({ target }) => {
      if (target instanceof HTMLElement) {
        this.#enter(target.closest<HTMLElement>('.entry.leaf') ?? undefined)
      }
    })
    document.addEventListener('focusout', () => {
      this.#enter(undefined)
    })
  }

  #enter(row: HTMLElement | undefined): undefined {
    this.#observer.disconnect()
    this.#isWaiting = false
    this.#row = row
    if (row !== undefined) {
      this.#observer.observe(row)
    }
  }

  #measureHidden(): number {
    if (this.#row === undefined) {
      return 0
    }
    const row = this.#row.getBoundingClientRect()
    const above = row.top - this.#masthead.getBoundingClientRect().bottom
    const below = row.bottom - this.#footer.getBoundingClientRect().top
    return Math.min(above, Math.max(below, 0))
  }

  #show(): undefined {
    const {
      glide,
      press: { isHeld },
    } = this.#part
    this.#isWaiting = isHeld
    if (!isHeld && this.#measureHidden() !== 0) {
      glide.start(() => window.scrollY + this.#measureHidden())
    }
  }
}
