import type { PageSearchRange } from './range.ts'

export function markPageSearch(
  element: HTMLElement,
  range: PageSearchRange | undefined
): undefined {
  const { textContent: text } = element
  if (range === undefined) {
    element.replaceChildren(text)
    return
  }
  const mark = document.createElement('mark')
  mark.setAttribute('class', 'search-match')
  mark.replaceChildren(text.slice(range.start, range.end))
  element.replaceChildren(
    text.slice(0, range.start),
    mark,
    text.slice(range.end)
  )
}
