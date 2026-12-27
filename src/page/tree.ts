import { message } from '../message.ts'

import { PageDisclosure, type PageDisclosureOpened } from './disclosure.ts'
import { listPageElement } from './element/list.ts'
import { requirePageElement } from './element/require.ts'
import { PageFade } from './fade.ts'
import type { PageTreeState } from './tree/state.ts'
import { readPageTreeState } from './tree/state/read.ts'
import { PageTreeSlip } from './tree/slip.ts'

const firstSelector = '#toggle-button-1'
const secondSelector = '#toggle-button-2'
const {
  page: { tree: text },
} = message
const { previousTitle } = text

type PageTreeEnd = Exclude<PageTreeState, 'partial'>

type PageTreeButtonText = Readonly<{
  isRecalling: boolean
  otherwise: string
  recalling: string
}>

export class PageTree {
  readonly #branch: readonly PageDisclosure[]

  readonly #fade = new PageFade(
    requirePageElement('#property-list', HTMLElement)
  )

  readonly #slip = new PageTreeSlip(requirePageElement('.content', HTMLElement))

  #remembered: ReadonlySet<PageDisclosure> | undefined

  public constructor(opened: PageDisclosureOpened) {
    const settle = this.#settle.bind(this)
    this.#branch = listPageElement('details', HTMLElement).map(
      (details) => new PageDisclosure(details, { opened, settle })
    )
  }

  public refresh(): undefined {
    const state = readPageTreeState(this.#branch)
    this.#showButton(firstSelector, {
      isRecalling: state === 'collapsed',
      otherwise: text.collapseAll,
      recalling: text.expandToPrevious,
    })
    this.#showButton(secondSelector, {
      isRecalling: state === 'expanded',
      otherwise: text.expandAll,
      recalling: text.collapseToPrevious,
    })
  }

  public watch(): undefined {
    this.#slip.watch()
    for (const each of this.#branch) {
      each.watch()
    }
    this.#watchButton(firstSelector, 'collapsed')
    this.#watchButton(secondSelector, 'expanded')
  }

  #change(recalled: PageTreeEnd): undefined {
    if (readPageTreeState(this.#branch) === recalled) {
      this.#recall()
    } else {
      this.#showAll(recalled === 'expanded')
    }
    this.#settle()
  }

  #recall(): undefined {
    for (const each of this.#branch) {
      each.show(this.#remembered?.has(each) ?? each.isOpen)
    }
  }

  #settle(): undefined {
    if (readPageTreeState(this.#branch) === 'partial') {
      this.#remembered = new Set(this.#branch.filter(({ isOpen }) => isOpen))
    }
    this.refresh()
  }

  #showAll(isOpen: boolean): undefined {
    for (const each of this.#branch) {
      each.show(isOpen)
    }
  }

  #showButton(
    selector: string,
    { isRecalling, otherwise, recalling }: PageTreeButtonText
  ): undefined {
    for (const button of listPageElement(selector, HTMLButtonElement)) {
      button.textContent = otherwise
      button.title = ''
      if (isRecalling) {
        button.textContent = recalling
        button.title = previousTitle
      }
      button.classList.toggle(
        'hidden',
        isRecalling && this.#remembered === undefined
      )
    }
  }

  #watchButton(selector: string, recalled: PageTreeEnd): undefined {
    for (const button of listPageElement(selector, HTMLButtonElement)) {
      button.addEventListener('click', () => {
        if (!this.#fade.isRunning) {
          this.#fade.run(() => {
            this.#change(recalled)
          })
        }
      })
    }
  }
}
