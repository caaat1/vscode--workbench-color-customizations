import { message } from '../message.ts'

import { listPageElement } from './element/list.ts'
import { requirePageElement } from './element/require.ts'
import { PageFade } from './fade.ts'
import { filterPageSearchLetter } from './search/filter.ts'
import { markPageSearch } from './search/mark.ts'
import { listPageSearchWord } from './search/word.ts'

const settleMs = 100

type PageSearchOrigin = Readonly<{
  opened: ReadonlySet<HTMLDetailsElement>
  scrollTop: number
}>

export class PageSearch {
  readonly #clear = requirePageElement('#search-clear', HTMLButtonElement)

  readonly #input = requirePageElement('#search-input', HTMLInputElement)

  readonly #list = requirePageElement('#property-list', HTMLElement)

  readonly #content = requirePageElement('.content', HTMLElement)

  readonly #fade = new PageFade(this.#list)

  #origin: PageSearchOrigin | undefined

  readonly #refresh: () => undefined

  readonly #result = requirePageElement('#search-result-count', HTMLElement)

  #timer: number | undefined

  public constructor(refresh: () => undefined) {
    this.#refresh = refresh
  }

  public watch(): undefined {
    this.#showClear()
    this.#input.addEventListener('input', () => {
      this.#showClear()
      clearTimeout(this.#timer)
      this.#timer = setTimeout(() => {
        this.#apply()
      }, settleMs)
    })
    this.#clear.addEventListener('click', () => {
      this.#input.value = ''
      this.#showClear()
      clearTimeout(this.#timer)
      this.#apply()
      this.#input.focus()
    })
  }

  #apply(): undefined {
    const wordList = listPageSearchWord(this.#input.value)
    this.#fade.run(() => {
      if (wordList.length === 0) {
        this.#end()
      } else {
        this.#filter(wordList)
      }
      this.#refresh()
    })
  }

  #end(): undefined {
    if (this.#origin === undefined) {
      return
    }
    this.#unmark()
    for (const each of this.#listDetails()) {
      each.open = this.#origin.opened.has(each)
    }
    this.#result.classList.add('hidden')
    this.#content.scrollTo(0, this.#origin.scrollTop)
    this.#origin = undefined
  }

  #filter(wordList: readonly string[]): undefined {
    this.#origin ??= {
      opened: new Set(this.#listDetails().filter(({ open }) => open)),
      scrollTop: this.#content.scrollTop,
    }
    const { byName, total } = filterPageSearchLetter(
      listPageElement(':scope > details', HTMLElement, this.#list),
      wordList
    )
    this.#result.textContent = message.page.search.found(total, byName)
    this.#result.classList.remove('hidden')
    this.#content.scrollTo(0, 0)
  }

  #listDetails(): readonly HTMLDetailsElement[] {
    return listPageElement('details', HTMLDetailsElement, this.#list)
  }

  #showClear(): undefined {
    this.#clear.classList.toggle('hidden', this.#input.value === '')
  }

  #unmark(): undefined {
    for (const name of ['search-hidden', 'search-description-match']) {
      for (const each of listPageElement(`.${name}`, HTMLElement, this.#list)) {
        each.classList.remove(name)
      }
    }
    for (const each of listPageElement(
      '.entry-name',
      HTMLElement,
      this.#list
    )) {
      markPageSearch(each, [])
    }
  }
}
