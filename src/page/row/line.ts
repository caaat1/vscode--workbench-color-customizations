import { requirePageElement } from '../element/require.ts'

const controlSelector = 'button, input'

function findLine(target: unknown): HTMLElement | undefined {
  if (target instanceof HTMLElement && !target.matches(controlSelector)) {
    return target.closest<HTMLElement>('.entry.leaf') ?? undefined
  }
  return undefined
}

function isSelecting(): boolean {
  return !(globalThis.getSelection()?.isCollapsed ?? true)
}

export function watchPageRowLine(): undefined {
  document.addEventListener('click', ({ target }) => {
    const line = findLine(target)
    if (line === undefined || isSelecting()) {
      return
    }

    const field = requirePageElement('.rgb-input', HTMLInputElement, line)
    const {
      value: { length: end },
    } = field
    field.focus()
    field.setSelectionRange(end, end)
  })
}
