import type { HtmlAttributeMap } from '../html/attribute.ts'
import { renderHtmlElement } from '../html/element/render.ts'
import { message } from '../message.ts'
import type { WebviewMessage } from '../webviewMessage.ts'

import { renderExportIcon, renderImportIcon } from './icon.ts'
import type { ColorEditorOption } from './option.ts'

type MenuOption = Pick<ColorEditorOption, 'about' | 'isReadOnly'>

const {
  page: { menu: text },
} = message

function renderItem(
  command: WebviewMessage['command'],
  content: string,
  attribute: HtmlAttributeMap = {}
): string {
  const button = renderHtmlElement(
    'button',
    {
      class: 'menu-item',
      'data-command': command,
      role: 'menuitem',
      type: 'button',
      ...attribute,
    },
    content
  )
  return renderHtmlElement('li', { role: 'none' }, button)
}

function renderMenuButton(): string {
  return renderHtmlElement(
    'button',
    {
      'aria-controls': 'menu-dropdown',
      'aria-expanded': 'false',
      'aria-haspopup': 'true',
      'aria-label': text.title,
      class: 'menu-button',
      id: 'menu-button',
      title: text.title,
      type: 'button',
    },
    '☰'
  )
}

function renderDropdown({ about, isReadOnly }: MenuOption): string {
  const item = [
    renderItem('helpRequested', text.help),
    renderItem('importRequested', renderImportIcon() + text.importing, {
      disabled: isReadOnly,
      title: text.importingTitle,
    }),
    renderItem('exportRequested', renderExportIcon() + text.exporting, {
      title: text.exportingTitle,
    }),
    renderItem('aboutRequested', text.about, { title: about }),
  ]
  return renderHtmlElement(
    'ul',
    {
      'aria-label': text.label,
      class: 'menu-dropdown hidden',
      id: 'menu-dropdown',
      role: 'menu',
    },
    `\n${item.join('\n')}\n`
  )
}

export function renderMenuHtml(option: MenuOption): string {
  return renderHtmlElement(
    'span',
    { class: 'menu-wrapper' },
    `\n${renderMenuButton()}\n${renderDropdown(option)}\n`
  )
}
