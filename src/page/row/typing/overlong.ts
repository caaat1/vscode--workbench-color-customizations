import { isPageColorHexOverlong } from '../../color/hex/overlong.ts'

const typing = 'insertText'

export function isPageRowTypingOverlong(
  {
    selectionEnd,
    selectionStart,
    value,
  }: Readonly<
    Pick<HTMLInputElement, 'selectionEnd' | 'selectionStart' | 'value'>
  >,
  { data, inputType }: Readonly<Pick<InputEvent, 'data' | 'inputType'>>
): boolean {
  const before = value.slice(0, selectionStart ?? value.length)
  const after = value.slice(selectionEnd ?? value.length)
  return (
    inputType === typing &&
    isPageColorHexOverlong(before + (data ?? '') + after)
  )
}
