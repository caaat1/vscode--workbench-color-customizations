import type { Registry, RegistryMeta } from '@fibber/hwb-workbench/registry'

import type { TierContents } from '../colorData/tier.ts'
import { renderHtmlElement } from '../html/element/render.ts'
import { message } from '../message.ts'

import { renderPicker } from './footer/picker.ts'
import { renderMenuHtml } from './menu.ts'
import type { ColorEditorOption } from './option.ts'
import { renderSearchHtml } from './search.ts'

type FooterOption = Pick<
  ColorEditorOption,
  'commitMode' | 'commitModeTarget' | 'isReadOnly' | 'registry' | 'registryMeta'
>

function renderCaption(content: string, title: string): string {
  return renderHtmlElement('p', { class: 'tier-caption', title }, content)
}

function writeCommitModeTitle({ commitModeTarget }: FooterOption): string {
  const {
    page: { commitMode: text },
  } = message
  if (commitModeTarget === 'workspace') {
    return text.title.workspace
  }
  return text.title.user
}

function renderCommitMode(option: FooterOption): string {
  const {
    page: { commitMode: text },
  } = message
  return renderPicker({
    choice: [
      { text: text.choice.immediate, value: 'immediate' },
      { text: text.choice.onBlurOrEnter, value: 'onBlurOrEnter' },
    ],
    id: 'commit-mode-select',
    label: text.label,
    selected: option.commitMode,
    title: writeCommitModeTitle(option),
  })
}

function renderRepresentation(): string {
  const {
    page: { representation: text },
  } = message
  return renderPicker({
    choice: [
      { text: text.choice.hex, value: 'hex' },
      { text: text.choice.rgb, value: 'rgb' },
      { text: text.choice.hsl, value: 'hsl' },
    ],
    id: 'representation-select',
    label: text.label,
    selected: 'hex',
  })
}

function countLeaf(registry: Registry): number {
  return registry.flatMap(([, entry]) => entry).length
}

function writeNonStandard({ branchList, leafList }: TierContents): string {
  const count =
    branchList.filter(({ hasNonStandard }) => hasNonStandard).length +
    leafList.filter(({ isNonStandard }) => isNonStandard).length
  if (count === 0) {
    return ''
  }
  return message.page.coverage.nonStandard(count)
}

function renderCoverage(
  tier: TierContents,
  registry: Registry,
  { lastVerified, source }: RegistryMeta
): string {
  const { branchList, leafList } = tier
  if (branchList.length + leafList.length === 0) {
    return ''
  }
  const {
    page: { coverage: text },
  } = message
  const coverage = [
    text.shown(branchList.length, leafList.length),
    writeNonStandard(tier),
    text.known(countLeaf(registry), source.version),
  ]
  return `${renderCaption(coverage.join(''), text.title(lastVerified))}\n`
}

function renderSetting(tier: TierContents, option: FooterOption): string {
  if (tier.leafList.length === 0) {
    return ''
  }
  if (option.isReadOnly) {
    return renderRepresentation()
  }
  return renderCommitMode(option) + renderRepresentation()
}

export function renderServicesHtml(
  tier: TierContents,
  option: FooterOption
): string {
  const letter = renderHtmlElement(
    'span',
    { class: 'letter-jump-buttons', id: 'footer-letter-jump-buttons' },
    ''
  )
  const control = renderHtmlElement(
    'div',
    { class: 'services-controls' },
    `\n${renderSearchHtml()}\n${renderMenuHtml(option.isReadOnly)}\n`
  )
  const auxiliary = renderHtmlElement('div', { class: 'field-auxiliary' }, '')
  const coverage = renderCoverage(tier, option.registry, option.registryMeta)
  const caption = coverage + renderSetting(tier, option)
  return renderHtmlElement(
    'footer',
    { class: 'services' },
    `${auxiliary}\n${letter}\n${caption}${control}\n`
  )
}
