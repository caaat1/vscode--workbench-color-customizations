import { message } from '../../../message.ts'

const maxShown = 15

export function writeBranchContent(
  name: readonly string[],
  hint?: string
): string {
  const shown = [...name]
  if (name.length > maxShown + 1) {
    const hidden = shown.splice(maxShown)
    shown.push(message.page.tree.more(hidden.length))
  }
  const list = shown.join('\n')
  if (hint === undefined) {
    return list
  }
  return `${hint}\n\n${list}`
}
