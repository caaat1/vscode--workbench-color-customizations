import { requirePageElement } from '../element/require.ts'

import type { PageScrollGlide } from './glide.ts'

const edgeSlack = 4
const footerGap = 8
const pageFraction = 0.85

export class PageScrollNav {
  readonly #content: HTMLElement

  readonly #footer = requirePageElement('.services', HTMLElement)

  readonly #glide: Readonly<Pick<PageScrollGlide, 'start'>>

  readonly #nav = requirePageElement('.scroll', HTMLElement)

  public constructor(
    content: HTMLElement,
    glide: Readonly<Pick<PageScrollGlide, 'start'>>
  ) {
    this.#content = content
    this.#glide = glide
  }

  public place(): undefined {
    const { top } = this.#footer.getBoundingClientRect()
    this.#nav.style.bottom = `${String(window.innerHeight - top + footerGap)}px`
  }

  public show(): undefined {
    const { clientHeight, scrollHeight, scrollTop } = this.#content
    const below = scrollHeight - clientHeight - scrollTop
    this.#hide('#scroll-top, #scroll-page-up', scrollTop <= edgeSlack)
    this.#hide('#scroll-bottom, #scroll-page-down', below <= edgeSlack)
  }

  public watch(): undefined {
    this.#watch('#scroll-top', () => 0)
    this.#watch('#scroll-bottom', () => this.#content.scrollHeight)
    this.#watchPage('#scroll-page-up', -pageFraction)
    this.#watchPage('#scroll-page-down', pageFraction)
    const observer = new ResizeObserver(() => {
      this.place()
    })
    observer.observe(this.#footer)
  }

  #hide(selector: string, isHidden: boolean): undefined {
    for (const button of this.#nav.querySelectorAll(selector)) {
      button.classList.toggle('hidden', isHidden)
    }
  }

  #watch(selector: string, readTarget: () => number): undefined {
    requirePageElement(selector, HTMLButtonElement).addEventListener(
      'click',
      () => {
        this.#glide.start(readTarget)
      }
    )
  }

  #watchPage(selector: string, fraction: number): undefined {
    requirePageElement(selector, HTMLButtonElement).addEventListener(
      'click',
      () => {
        const { clientHeight, scrollTop } = this.#content
        const target = scrollTop + clientHeight * fraction
        this.#glide.start(() => target)
      }
    )
  }
}
