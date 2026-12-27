import { renderHtmlElement } from '../../../../html/element/render.ts'
import { renderHtmlVoid } from '../../../../html/void/render.ts'

const pairCount = 2

function renderChannel(): string {
  const number = renderHtmlVoid('input', {
    class: 'channel-number',
    min: 0,
    type: 'number',
  })
  const unit = renderHtmlElement('span', { class: 'channel-unit' }, '')
  const slider = renderHtmlVoid('input', {
    class: 'slider',
    min: 0,
    type: 'range',
  })
  return renderHtmlElement(
    'span',
    { class: 'channel' },
    [
      renderHtmlElement('span', { class: 'channel-letter' }, ''),
      renderHtmlElement('span', { class: 'channel-value' }, number + unit),
      slider,
    ].join('')
  )
}

function renderPair(): string {
  return renderHtmlElement(
    'span',
    { class: 'channel-pair' },
    renderChannel() + renderChannel()
  )
}

export function renderSliderList(label: string): string {
  return renderHtmlElement(
    'span',
    { 'aria-label': label, class: 'sliders', role: 'group' },
    `\n    ${renderPair().repeat(pairCount)}\n  `
  )
}
