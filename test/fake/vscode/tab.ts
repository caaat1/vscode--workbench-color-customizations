import { FakeState } from './state.ts'
import type { FakeTab } from './tab/input.ts'

type FakeTabGroup = Readonly<{ tabs: readonly FakeTab[] }>

async function closeTab(closed: readonly FakeTab[]): Promise<undefined> {
  await Promise.resolve()
  const { current } = FakeState
  current.tabList = current.tabList.filter((tab) => !closed.includes(tab))
}

export const tabGroups = {
  get all(): readonly FakeTabGroup[] {
    return FakeState.current.tabList.map((tab) => ({ tabs: [tab] }))
  },
  close: closeTab,
}
