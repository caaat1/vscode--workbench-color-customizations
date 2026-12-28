import { palettePath } from '@fibber/workbench-color-customizations-hwb/palette'

import { renderHtmlElement } from '../html/element/render.ts'
import { escapeHtml } from '../html/escape.ts'

export function renderWarningHtml(warning: string): string {
  const path = escapeHtml(palettePath)
  const marked = renderHtmlElement('code', { class: 'path' }, path)
  const content = escapeHtml(warning).replaceAll(path, () => marked)
  return renderHtmlElement('p', { class: 'warning' }, content)
}
