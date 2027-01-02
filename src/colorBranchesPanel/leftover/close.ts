import { type Tab, TabInputWebview, window } from 'vscode'

import { panelType } from '../type.ts'

function isLeftover({ input }: Readonly<Pick<Tab, 'input'>>): boolean {
  return (
    input instanceof TabInputWebview && input.viewType.endsWith(`-${panelType}`)
  )
}

export async function closeLeftoverPanel(): Promise<undefined> {
  const leftover = window.tabGroups.all
    .flatMap(({ tabs }) => tabs)
    .filter((tab) => isLeftover(tab))
  await window.tabGroups.close(leftover)
}
