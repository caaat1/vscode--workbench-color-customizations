import type { FakeDisposable } from './disposable.ts'
import { type FakeFileEvent, FakeState } from './state.ts'

type FakeFileRegister = (listener: () => unknown) => FakeDisposable

type FakeFileWatcher = FakeDisposable &
  Readonly<{ onDidCreate: FakeFileRegister; onDidDelete: FakeFileRegister }>

function buildRegister(event: FakeFileEvent, glob: string): FakeFileRegister {
  const {
    current: { fileListenerSet },
  } = FakeState
  function register(run: () => unknown): FakeDisposable {
    const listener = { event, glob, run }
    fileListenerSet.add(listener)
    return {
      dispose: (): void => {
        fileListenerSet.delete(listener)
      },
    }
  }
  return register
}

function createFileSystemWatcher(glob: string): FakeFileWatcher {
  return {
    dispose: (): void => {
      FakeState.current.fileListenerSet.clear()
    },
    onDidCreate: buildRegister('create', glob),
    onDidDelete: buildRegister('delete', glob),
  }
}

export { createFileSystemWatcher }
