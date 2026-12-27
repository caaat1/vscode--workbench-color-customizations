import type { Disposable, Uri } from 'vscode'

export type ExtensionHost = Readonly<{
  extension: Readonly<{ id: string; packageJSON: unknown }>
  extensionUri: Readonly<Uri>
  subscriptions: Readonly<{
    push: (...disposable: readonly Readonly<Disposable>[]) => number
  }>
}>
