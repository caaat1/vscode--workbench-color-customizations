import { randomBytes } from 'node:crypto'

import { renderHtmlElement } from '../html/element/render.ts'
import { escapeHtml } from '../html/escape.ts'
import { renderHtmlVoid } from '../html/void/render.ts'
import { message } from '../message.ts'

import type { ColorEditorOption } from './option.ts'

type PageOption = Pick<
  ColorEditorOption,
  'colorModel' | 'cspSource' | 'scriptSource' | 'styleSource'
>

const nonceByteLength = 16

const veilStyle = `
.loading-veil {
  background-color: var(--vscode-editor-background, oklch(20% 0 0 / 1));
  bottom: 0;
  left: 0;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 2147483647;
}
`

function writePolicy(cspSource: string, nonce: string): string {
  return [
    "default-src 'none';",
    `img-src ${cspSource};`,
    "style-src-attr 'unsafe-inline';",
    `style-src-elem 'nonce-${nonce}';`,
    `script-src 'nonce-${nonce}';`,
  ].join(' ')
}

function renderHead(
  { cspSource, styleSource }: PageOption,
  nonce: string
): string {
  const line = [
    renderHtmlVoid('meta', {
      content: 'text/html; charset=UTF-8',
      'http-equiv': 'Content-Type',
    }),
    renderHtmlVoid('meta', {
      content: writePolicy(cspSource, nonce),
      'http-equiv': 'Content-Security-Policy',
    }),
    renderHtmlElement('title', {}, escapeHtml(message.page.heading)),
    renderHtmlElement('style', { nonce }, veilStyle),
    ...styleSource.map((href) =>
      renderHtmlVoid('link', { href, nonce, rel: 'stylesheet' })
    ),
  ]
  return renderHtmlElement('head', {}, `\n${line.join('\n')}\n`)
}

function renderVeil(): string {
  return renderHtmlElement(
    'div',
    { 'aria-hidden': 'true', class: 'loading-veil', id: 'loading-veil' },
    ''
  )
}

export function renderPage(option: PageOption, content: string): string {
  const nonce = randomBytes(nonceByteLength).toString('base64')
  const line = [
    renderVeil(),
    content,
    renderHtmlElement('script', { nonce, src: option.scriptSource }, ''),
  ]
  const body = renderHtmlElement(
    'body',
    { 'data-color-model': option.colorModel },
    `\n${line.join('\n')}\n`
  )
  const head = renderHead(option, nonce)
  const page = renderHtmlElement('html', { lang: 'en' }, `\n${head}\n${body}\n`)
  return `<!DOCTYPE html>\n${page}`
}
