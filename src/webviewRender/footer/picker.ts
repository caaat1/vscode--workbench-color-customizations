import { renderHtmlElement } from '../../html/element/render.ts'

type PickerChoice = Readonly<{ text: string; value: string }>

type PickerOption = Readonly<{
  choice: readonly PickerChoice[]
  id: string
  label: string
  selected: string
  title?: string
}>

export function renderPicker({
  choice,
  id,
  label,
  selected,
  title,
}: PickerOption): string {
  const option = choice.map(({ text, value }) =>
    renderHtmlElement('option', { selected: value === selected, value }, text)
  )
  const select = renderHtmlElement('select', { id }, option.join(''))
  const picker = renderHtmlElement(
    'label',
    { class: 'tier-caption setting setting-picker', title },
    label + select
  )
  return `${picker}\n`
}
