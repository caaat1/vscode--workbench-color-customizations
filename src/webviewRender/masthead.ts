import { renderHtmlElement } from '../html/element/render.ts'
import { escapeHtml } from '../html/escape.ts'
import { message } from '../message.ts'

import type { ColorEditorOption } from './option.ts'

function renderWarning(warning: readonly string[]): string {
  return warning
    .map((each) => {
      const text = renderHtmlElement(
        'p',
        { class: 'warning' },
        escapeHtml(each)
      )
      return `${text}\n`
    })
    .join('')
}

function renderToggleList(hasEntry: boolean): string {
  if (!hasEntry) {
    return ''
  }
  const list = [
    renderHtmlElement(
      'button',
      {
        class: 'toggle-all-button hidden',
        id: 'toggle-button-1',
        type: 'button',
      },
      message.page.tree.expandToPrevious
    ),
    renderHtmlElement(
      'button',
      { class: 'toggle-all-button', id: 'toggle-button-2', type: 'button' },
      message.page.tree.expandAll
    ),
    renderHtmlElement(
      'span',
      { class: 'letter-jump-buttons', id: 'letter-jump-buttons' },
      ''
    ),
  ]
  return `${list.join('\n')}\n`
}

export function renderMastheadHtml(
  {
    headingTitle,
    warning,
  }: Pick<ColorEditorOption, 'headingTitle' | 'warning'>,
  hasEntry: boolean
): string {
  const heading = renderHtmlElement(
    'h2',
    { title: headingTitle },
    escapeHtml(message.page.heading)
  )
  const auxiliary = renderHtmlElement('div', { class: 'field-auxiliary' }, '')
  const toggle = renderToggleList(hasEntry)
  return renderHtmlElement(
    'header',
    { class: 'page' },
    `\n${renderWarning(warning)}${heading}\n${toggle}${auxiliary}`
  )
}
