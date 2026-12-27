import { renderHtmlElement } from '../../../html/element/render.ts'
import { message } from '../../../message.ts'

const {
  page: { row },
} = message
const { opacity: text } = row

const signList = [
  { level: 'fine', sign: 'ⓘ', title: text.fine },
  { level: 'near', sign: 'ⓘ', title: text.near },
  { level: 'full', sign: '⚠', title: text.full },
]

function renderOpacitySignList(): string {
  return signList
    .map(({ level, sign, title }) =>
      renderHtmlElement(
        'span',
        { class: 'hint transparent', 'data-level': level, title },
        sign
      )
    )
    .join('')
}

function renderNote(level: string, content: string): string {
  const small = renderHtmlElement('small', {}, content)
  return renderHtmlElement(
    'span',
    { class: 'opacity-note', 'data-level': level },
    small
  )
}

function renderOpacityNoteList(): string {
  return renderNote('near', text.near) + renderNote('full', text.full)
}

export { renderOpacityNoteList, renderOpacitySignList }
