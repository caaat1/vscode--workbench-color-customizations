import type { PageSearchRange } from './range.ts'

function createMark(text: string): HTMLElement {
  const mark = document.createElement('mark')
  mark.setAttribute('class', 'search-match')
  mark.replaceChildren(text)
  return mark
}

export function markPageSearch(
  element: HTMLElement,
  rangeList: readonly PageSearchRange[]
): undefined {
  const { textContent: text } = element
  const content: (HTMLElement | string)[] = []
  let position = 0
  for (const { end, start } of rangeList) {
    content.push(
      text.slice(position, start),
      createMark(text.slice(start, end))
    )
    position = end
  }
  element.replaceChildren(...content, text.slice(position))
}
