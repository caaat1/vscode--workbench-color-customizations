import { findPageElement } from './element/find.ts'
import { requirePageElement } from './element/require.ts'
import { PageLetterBar } from './letter/bar.ts'
import type { PageLetterGroup } from './letter/group.ts'
import { listPageLetterGroup } from './letter/group/list.ts'
import { PagePress } from './press.ts'
import { PageScrollGlide } from './scroll/glide.ts'
import { PageScrollNav } from './scroll/nav.ts'
import { PageScrollReveal } from './scroll/reveal.ts'

const settleMs = 50

export class PageScroll {
  readonly #content = requirePageElement('.content', HTMLElement)

  readonly #footer = requirePageElement('.services', HTMLElement)

  readonly #glide = new PageScrollGlide(this.#content, () => {
    this.#renderLetter()
  })

  readonly #group = listPageLetterGroup()

  readonly #masthead = requirePageElement('.page', HTMLElement)

  readonly #letter = this.#listLetterBar()

  readonly #nav = new PageScrollNav(this.#content, this.#glide)

  readonly #press = new PagePress(() => {
    this.#update()
    this.#reveal.release()
  })

  readonly #reveal = new PageScrollReveal(this.#press)

  #timer: number | undefined

  public showOpened(summary: HTMLElement, height: number): undefined {
    if (this.#measureHidden(summary, height) > 0) {
      this.#glide.start(
        () => this.#content.scrollTop + this.#measureHidden(summary, height)
      )
    }
  }

  public watch(): undefined {
    this.#nav.watch()
    this.#nav.show()
    this.#showLetter()
    this.#nav.place()
    this.#press.watch()
    this.#reveal.watch()
    this.#watchSize()
    this.#watchColor()
  }

  #jump({ summary }: PageLetterGroup): undefined {
    this.#glide.start(
      () =>
        summary.getBoundingClientRect().top +
        this.#content.scrollTop -
        this.#content.getBoundingClientRect().top
    )
  }

  #listLetterBar(): readonly PageLetterBar[] {
    const slot = findPageElement('#letter-jump-buttons', HTMLElement)
    if (slot === undefined) {
      return []
    }
    const shared = {
      group: this.#group,
      jump: (group: PageLetterGroup): undefined => {
        this.#jump(group)
      },
    }
    return [
      new PageLetterBar({
        ...shared,
        bar: this.#masthead,
        isBeyond: (summary, bar) => summary.bottom <= bar.bottom,
        slot,
      }),
      new PageLetterBar({
        ...shared,
        bar: this.#footer,
        isBeyond: (summary, bar) => summary.top >= bar.top,
        slot: requirePageElement('#footer-letter-jump-buttons', HTMLElement),
      }),
    ]
  }

  #measureHidden(summary: HTMLElement, height: number): number {
    const line = summary.getBoundingClientRect()
    const { bottom, top } = this.#content.getBoundingClientRect()
    const { scrollPaddingBottom } = getComputedStyle(this.#content)
    const gap = Number(scrollPaddingBottom.replace('px', ''))
    return Math.min(line.bottom + height + gap - bottom, line.top - top)
  }

  #renderLetter(): undefined {
    if (!this.#press.isHeld) {
      for (const each of this.#letter) {
        each.render()
      }
    }
  }

  #update(): undefined {
    this.#nav.show()
    this.#nav.place()
    if (this.#glide.isMoving) {
      return
    }
    clearTimeout(this.#timer)
    this.#timer = setTimeout(() => {
      this.#renderLetter()
    }, settleMs)
  }

  #showLetter(): undefined {
    const height = this.#letter.at(-1)?.measure() ?? 0
    for (const each of this.#letter) {
      each.reserve(height)
    }
    this.#renderLetter()
  }

  #watchColor(): undefined {
    const observer = new MutationObserver(() => {
      for (const each of this.#letter) {
        each.dim()
      }
    })
    observer.observe(requirePageElement('#property-list', HTMLElement), {
      attributeFilter: ['class'],
      subtree: true,
    })
  }

  #watchSize(): undefined {
    const update = this.#update.bind(this)
    const observer = new ResizeObserver(update)
    observer.observe(this.#content)
    observer.observe(requirePageElement('#property-list', HTMLElement))
    this.#content.addEventListener('scroll', update, { passive: true })
  }
}
