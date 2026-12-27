import { readPageMotionDuration } from '../motion/duration/read.ts'
import type { PagePress } from '../press.ts'

const durationMs = 300

function chooseBehavior(): ScrollBehavior {
  if (readPageMotionDuration(durationMs) === 0) {
    return 'instant'
  }
  return 'smooth'
}

export class PageScrollReveal {
  #isWaiting = false

  readonly #observer = new ResizeObserver(() => {
    this.#show()
  })

  readonly #press: Readonly<Pick<PagePress, 'isHeld'>>

  #row: HTMLElement | undefined

  public constructor(press: Readonly<Pick<PagePress, 'isHeld'>>) {
    this.#press = press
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

  #show(): undefined {
    const { isHeld } = this.#press
    this.#isWaiting = isHeld
    if (!isHeld) {
      this.#row?.scrollIntoView({
        behavior: chooseBehavior(),
        block: 'nearest',
      })
    }
  }
}
