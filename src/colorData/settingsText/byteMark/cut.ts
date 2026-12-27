const byteMark = '\u{FEFF}'

type MarkedText = Readonly<{
  mark: string
  text: string
}>

export function cutByteMark(text: string): MarkedText {
  if (text.startsWith(byteMark)) {
    return { mark: byteMark, text: text.slice(byteMark.length) }
  }
  return { mark: '', text }
}
