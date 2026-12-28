import { listPageElement } from '../element/list.ts'
import { requirePageElement } from '../element/require.ts'

import type { PageSearchCount } from './count.ts'
import { markPageSearch } from './mark.ts'
import { findPageSearchRange } from './range/find.ts'
import { mergePageSearchRange } from './range/merge.ts'

type PageSearchScope = Readonly<{ path: string; wordList: readonly string[] }>

function hasEveryWord(text: string, wordList: readonly string[]): boolean {
  const lowered = text.toLowerCase()
  return wordList.every((word) => lowered.includes(word))
}

function nameItem(
  item: HTMLElement,
  { path: parent, wordList }: PageSearchScope
): PageSearchScope {
  const name = requirePageElement('.entry-name', HTMLElement, item)
  const path = parent + name.textContent
  const rangeList = wordList
    .map((word) => findPageSearchRange({ path, start: parent.length }, word))
    .filter((range) => range !== undefined)
  markPageSearch(name, mergePageSearchRange(rangeList))
  return { path, wordList }
}

function filterLeaf(
  item: HTMLElement,
  { path, wordList }: PageSearchScope
): PageSearchCount {
  const { title } = requirePageElement('.entry-name', HTMLElement, item)
  const isNamed = hasEveryWord(path, wordList)
  const isDescribed = hasEveryWord(title, wordList)
  const isFound = isNamed || isDescribed
  item.classList.toggle('search-hidden', !isFound)
  item.classList.toggle('search-description-match', isDescribed)
  return { byName: Number(isNamed), total: Number(isFound) }
}

function sumCount(count: readonly PageSearchCount[]): PageSearchCount {
  const sum = { byName: 0, total: 0 }
  for (const { byName, total } of count) {
    sum.byName += byName
    sum.total += total
  }
  return sum
}

function filterPageSearch(
  parent: HTMLElement,
  scope: PageSearchScope
): PageSearchCount {
  const leaf = listPageElement(':scope > ul > .leaf', HTMLElement, parent).map(
    (item) => filterLeaf(item, nameItem(item, scope))
  )
  const branch = listPageElement(
    ':scope > ul > li > details',
    HTMLDetailsElement,
    parent
  ).map((details) => {
    const count = filterPageSearch(details, nameItem(details, scope))
    details.parentElement?.classList.toggle('search-hidden', count.total === 0)
    return count
  })
  const sum = sumCount([...leaf, ...branch])
  if (sum.total > 0) {
    parent.setAttribute('open', '')
  }
  return sum
}

export function filterPageSearchLetter(
  letter: readonly HTMLElement[],
  wordList: readonly string[]
): PageSearchCount {
  return sumCount(
    letter.map((details) => {
      const count = filterPageSearch(details, { path: '', wordList })
      details.classList.toggle('search-hidden', count.total === 0)
      return count
    })
  )
}
