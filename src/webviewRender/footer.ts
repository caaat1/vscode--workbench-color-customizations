import type {
  Registry,
  RegistryMeta,
} from '@fibber/workbench-color-customizations-hwb/registry'

import type { TierContents } from '../colorData/tier.ts'
import { renderHtmlElement } from '../html/element/render.ts'
import { message } from '../message.ts'

import { renderMenuHtml } from './menu.ts'
import type { ColorEditorOption } from './option.ts'
import { renderSearchHtml } from './search.ts'
import { renderSettingHtml } from './setting.ts'

type FooterOption = Pick<
  ColorEditorOption,
  | 'about'
  | 'colorModel'
  | 'commitMode'
  | 'isReadOnly'
  | 'registry'
  | 'registryMeta'
  | 'settingTarget'
>

function renderCaption(content: string, title: string): string {
  return renderHtmlElement('p', { class: 'tier-caption', title }, content)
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
    `\n${[
      renderSearchHtml(),
      renderSettingHtml(option),
      renderMenuHtml(option),
    ].join('\n')}\n`
  )
  const auxiliary = renderHtmlElement('div', { class: 'field-auxiliary' }, '')
  const coverage = renderCoverage(tier, option.registry, option.registryMeta)
  return renderHtmlElement(
    'footer',
    { class: 'services' },
    `${auxiliary}\n${letter}\n${coverage}${control}\n`
  )
}
