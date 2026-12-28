import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

import { renderHtmlElement } from '../html/element/render.ts'
import { escapeHtml } from '../html/escape.ts'
import { paletteCommand } from '../message.ts'

const literalList = [palettePath, paletteCommand] as const

export function renderWarningHtml(warning: string): string {
  let content = escapeHtml(warning)
  for (const each of literalList) {
    const literal = escapeHtml(each)
    const marked = renderHtmlElement('code', { class: 'literal' }, literal)
    content = content.replaceAll(literal, () => marked)
  }
  return renderHtmlElement('p', { class: 'warning' }, content)
}
