import type { FakeDisposable } from './disposable.ts'
import { FakeState } from './state.ts'

async function executeCommand(
  id: string,
  ...argument: readonly string[]
): Promise<undefined> {
  await Promise.resolve()
  FakeState.current.executedList.push([id, ...argument])
}

function registerCommand(id: string, run: () => unknown): FakeDisposable {
  const {
    current: { commandMap },
  } = FakeState
  commandMap.set(id, run)
  return {
    dispose: (): void => {
      commandMap.delete(id)
    },
  }
}

export { executeCommand, registerCommand }
