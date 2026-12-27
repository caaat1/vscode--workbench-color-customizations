import { writeLeafText } from '../colorData/leaf/text/write.ts'
import type { LeafColor } from '../colorData/leaf.ts'
import type { ColorOpacity } from '../colorData/opacity.ts'
import { readColorOpacity } from '../colorData/opacity/read.ts'
import { writeSwatchTitle } from '../colorData/swatch/title/write.ts'
import { renderHtmlElement } from '../html/element/render.ts'
import { escapeHtml } from '../html/escape.ts'
import { renderHtmlVoid } from '../html/void/render.ts'
import { message } from '../message.ts'

import { renderHint, renderNonStandardHint } from './hint.ts'
import {
  renderOpacityNoteList,
  renderOpacitySignList,
} from './leaf/opacity/render.ts'
import { renderSliderList } from './leaf/slider/list/render.ts'

const opaqueAlpha = 'ff'
const transparentAlpha = '80'
const hexPattern = /^[\da-f]{8}$/iv
const {
  page: { row: text },
} = message

function readFallbackAlpha({
  defaultAlpha,
  requiresTransparency,
}: LeafColor): string {
  if (requiresTransparency) {
    return defaultAlpha ?? transparentAlpha
  }
  return opaqueAlpha
}

function writeFieldText(leaf: LeafColor): string {
  const value = writeLeafText(leaf)
  if (hexPattern.test(value)) {
    return `#${value}`
  }
  return value
}

function readRowClass({ isDefault, isSet }: LeafColor): string {
  if (isDefault) {
    return 'entry leaf default'
  }
  if (isSet) {
    return 'entry leaf'
  }
  return 'entry leaf unset'
}

function writeSwatchStyle(leaf: LeafColor): string | undefined {
  if (leaf.isSet && !leaf.isDefault) {
    return `--swatch-color: #${writeLeafText(leaf)};`
  }
  return undefined
}

function readSwatchKind({
  isDefault,
  isSet,
}: LeafColor): 'default' | 'set' | 'unset' {
  if (isDefault) {
    return 'default'
  }
  if (isSet) {
    return 'set'
  }
  return 'unset'
}

function renderSwatch(leaf: LeafColor): string {
  return renderHtmlElement(
    'button',
    {
      'aria-label': text.label(text.openTitle, leaf.fullKey),
      class: 'swatch',
      style: writeSwatchStyle(leaf),
      tabindex: -1,
      title: writeSwatchTitle(readSwatchKind(leaf), leaf.alpha),
      type: 'button',
    },
    ''
  )
}

function readOpacity(leaf: LeafColor): ColorOpacity | undefined {
  if (leaf.requiresTransparency) {
    return readColorOpacity(leaf.alpha)
  }
  return undefined
}

function renderOpacitySign({ requiresTransparency }: LeafColor): string {
  if (requiresTransparency) {
    return renderOpacitySignList()
  }
  return ''
}

function renderOpacityNote({ requiresTransparency }: LeafColor): string {
  if (requiresTransparency) {
    return renderOpacityNoteList()
  }
  return ''
}

function renderDeprecationHint({ deprecationMessage }: LeafColor): string {
  if (deprecationMessage === undefined) {
    return ''
  }
  return renderHint('deprecation', '⚠', deprecationMessage)
}

function renderHintList(leaf: LeafColor): string {
  return [
    renderOpacitySign(leaf),
    renderDeprecationHint(leaf),
    renderNonStandardHint(leaf.isNonStandard),
  ].join('')
}

function renderInput(leaf: LeafColor): string {
  return renderHtmlVoid('input', {
    'aria-label': leaf.fullKey,
    class: 'rgb-input',
    'data-full-key': leaf.fullKey,
    'data-unset-alpha': readFallbackAlpha(leaf),
    placeholder: text.placeholder.hex,
    spellcheck: 'false',
    title: text.fieldHint,
    type: 'text',
    value: writeFieldText(leaf),
  })
}

function renderButton(
  kind: 'default' | 'remove',
  { fullKey }: LeafColor,
  { sign, title }: Readonly<{ sign: string; title: string }>
): string {
  return renderHtmlElement(
    'button',
    {
      'aria-label': text.label(title, fullKey),
      class: `${kind}-button`,
      'data-full-key': fullKey,
      title,
      type: 'button',
    },
    sign
  )
}

export function renderLeafRow(leaf: LeafColor): string {
  const { description, fullKey, key } = leaf
  const slider = renderSliderList(
    fullKey,
    writeLeafText(leaf),
    readFallbackAlpha(leaf)
  )
  const name = renderHtmlElement(
    'span',
    { class: 'entry-name leaf', title: description },
    escapeHtml(key)
  )
  const buttonForDefault = renderButton('default', leaf, {
    sign: '↺',
    title: text.defaultTitle,
  })
  const buttonForRemoval = renderButton('remove', leaf, {
    sign: '✕',
    title: text.removeTitle,
  })
  const head = renderHtmlElement(
    'span',
    { class: 'leaf-head' },
    name + renderHintList(leaf)
  )
  const value = renderHtmlElement(
    'span',
    { class: 'leaf-value' },
    [
      renderSwatch(leaf),
      renderInput(leaf),
      buttonForDefault,
      buttonForRemoval,
    ].join('')
  )
  return renderHtmlElement(
    'li',
    {
      class: readRowClass(leaf),
      'data-opacity': readOpacity(leaf),
      'data-search-text': `${fullKey} ${description ?? ''}`.toLowerCase(),
    },
    `
  ${head}
  ${value}
  ${slider}
  ${renderOpacityNote(leaf)}
`
  )
}
