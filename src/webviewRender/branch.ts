import type { Registry } from '@fibber/workbench-color-customizations-hwb/registry'

import { getTierContents } from '../colorData/branch.ts'
import type { TierBranch } from '../colorData/tier.ts'
import { renderHtmlElement } from '../html/element/render.ts'
import { escapeHtml } from '../html/escape.ts'
import { message } from '../message.ts'
import { compareText } from '../text/compare.ts'

import { writeBranchContent } from './branch/content/write.ts'
import { readBranchPreview } from './branch/preview/read.ts'
import { renderNonStandardHint } from './hint.ts'
import { renderLeafRow } from './leaf.ts'

type ColorSource = Readonly<{ registry: Registry; source: unknown }>

type SortedEntry = Readonly<{
  html: string
  label: string
  name: string
}>

type LetterGroup = Readonly<{
  entry: readonly SortedEntry[]
  letter: string
}>

function joinHtml(entry: readonly SortedEntry[]): string {
  return entry.map(({ html }) => html).join('\n')
}

function listLabel(entry: readonly SortedEntry[]): readonly string[] {
  return entry.map(({ label }) => label)
}

function renderBranch(
  branch: TierBranch,
  child: readonly SortedEntry[]
): string {
  const content = writeBranchContent(listLabel(child), branch.hint)
  const name = renderHtmlElement(
    'span',
    { class: 'entry-name branch' },
    `${escapeHtml(branch.segment)}.`
  )
  const summary = renderHtmlElement(
    'summary',
    { class: 'clickable entry branch', title: content },
    name + renderNonStandardHint(branch.hasNonStandard)
  )
  const details = renderHtmlElement(
    'details',
    { class: 'branch-details' },
    `\n${summary}\n<ul>\n${joinHtml(child)}\n</ul>\n`
  )
  return renderHtmlElement('li', {}, details)
}

function listEntry(
  color: ColorSource,
  path: readonly string[]
): readonly SortedEntry[] {
  const tier = getTierContents(color.source, color.registry, path)
  const branch = tier.branchList.map((each) => ({
    html: renderBranch(each, listEntry(color, [...path, each.segment])),
    label: `${each.segment}.`,
    name: each.segment,
  }))
  const leaf = tier.leafList.map((each) => ({
    html: renderLeafRow(each),
    label: each.key,
    name: each.key,
  }))
  return [...branch, ...leaf].toSorted((left, right) =>
    compareText(left.name, right.name)
  )
}

function groupByLetter(entry: readonly SortedEntry[]): readonly LetterGroup[] {
  const group: Readonly<{ entry: SortedEntry[]; letter: string }>[] = []
  for (const each of entry) {
    const letter = each.name.slice(0, 1).toUpperCase()
    const last = group.at(-1)
    if (last?.letter === letter) {
      last.entry.push(each)
    } else {
      group.push({ entry: [each], letter })
    }
  }
  return group
}

function renderPreview(preview: string | undefined): string {
  if (preview === undefined) {
    return ''
  }
  return renderHtmlElement(
    'span',
    { class: 'preview' },
    `(${escapeHtml(preview)})`
  )
}

function renderLetterGroup(
  { entry, letter }: LetterGroup,
  segment: readonly string[]
): string {
  const header = [
    renderHtmlElement('span', { class: 'letter' }, escapeHtml(letter)),
    renderHtmlElement('span', { class: 'count' }, String(entry.length)),
    renderPreview(readBranchPreview(segment, letter)),
  ]
  const summary = renderHtmlElement(
    'span',
    { class: 'letter-group-header' },
    header.join('')
  )
  const heading = renderHtmlElement(
    'summary',
    { title: writeBranchContent(listLabel(entry)) },
    summary
  )
  return renderHtmlElement(
    'details',
    { class: 'letter-group' },
    `\n${heading}\n<ul>\n${joinHtml(entry)}\n</ul>\n`
  )
}

export function renderPropertyListHtml(color: ColorSource): string {
  const entry = listEntry(color, [])
  if (entry.length === 0) {
    const heading = renderHtmlElement('code', {}, message.page.heading)
    return renderHtmlElement(
      'p',
      {},
      message.page.empty.before + heading + message.page.empty.after
    )
  }
  const { branchList } = getTierContents(color.source, color.registry, [])
  const segment = branchList.map((branch) => branch.segment)
  return groupByLetter(entry)
    .map((group) => renderLetterGroup(group, segment))
    .join('\n')
}
