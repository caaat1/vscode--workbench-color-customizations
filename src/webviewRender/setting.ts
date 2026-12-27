import type { SettingTarget } from '../colorData/setting/target.ts'
import { renderHtmlElement } from '../html/element/render.ts'
import { message } from '../message.ts'

import type { ColorEditorOption } from './option.ts'
import { renderPicker } from './setting/picker.ts'

type SettingOption = Pick<
  ColorEditorOption,
  'commitMode' | 'isReadOnly' | 'representation' | 'settingTarget'
>

const {
  page: { commitMode, representation, setting: text },
} = message

function writeTitle(target: SettingTarget): string {
  if (target === 'workspace') {
    return text.kept.workspace
  }
  return text.kept.user
}

function renderCommitMode(option: SettingOption): string {
  return renderPicker({
    choice: [
      { text: commitMode.choice.immediate, value: 'immediate' },
      { text: commitMode.choice.onBlurOrEnter, value: 'onBlurOrEnter' },
    ],
    id: 'commit-mode-select',
    label: commitMode.label,
    selected: option.commitMode,
    title: writeTitle(option.settingTarget.commitMode),
  })
}

function renderRepresentation(option: SettingOption): string {
  return renderPicker({
    choice: [
      { text: representation.choice.hex, value: 'hex' },
      { text: representation.choice.rgb, value: 'rgb' },
      { text: representation.choice.hsl, value: 'hsl' },
      { text: representation.choice.hwb, value: 'hwb' },
    ],
    id: 'representation-select',
    label: representation.label,
    selected: option.representation,
    title: writeTitle(option.settingTarget.representation),
  })
}

function listPicker(option: SettingOption): readonly string[] {
  if (option.isReadOnly) {
    return [renderRepresentation(option)]
  }
  return [renderCommitMode(option), renderRepresentation(option)]
}

function renderButton(): string {
  return renderHtmlElement(
    'button',
    {
      'aria-controls': 'settings-dropdown',
      'aria-expanded': 'false',
      'aria-haspopup': 'dialog',
      'aria-label': text.title,
      class: 'settings-button',
      id: 'settings-button',
      title: text.title,
      type: 'button',
    },
    '&#9881;'
  )
}

function renderAll(): string {
  return renderHtmlElement(
    'button',
    {
      class: 'menu-item',
      'data-command': 'settingsRequested',
      title: text.allTitle,
      type: 'button',
    },
    text.all
  )
}

export function renderSettingHtml(option: SettingOption): string {
  const dropdown = renderHtmlElement(
    'div',
    {
      'aria-label': text.title,
      class: 'menu-dropdown hidden',
      id: 'settings-dropdown',
      role: 'dialog',
    },
    `\n${[...listPicker(option), renderAll()].join('\n')}\n`
  )
  return renderHtmlElement(
    'span',
    { class: 'menu-wrapper' },
    `\n${renderButton()}\n${dropdown}\n`
  )
}
