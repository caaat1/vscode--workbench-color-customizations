import type { ColorChange } from '../colorData/change.ts'
import { withRemovedLeaf, withUpdatedLeafColor } from '../colorData/branch.ts'
import { DEFAULT_COLOR_VALUE } from '../colorData/default.ts'
import { isDefaultColorValue } from '../colorData/default/is.ts'
import {
  exportColorDataToClipboard,
  importColorDataFromClipboard,
} from '../colorData/store/clipboard.ts'
import {
  findInheritedColor,
  findReadOnlyReason,
  loadColorData,
  saveColorData,
} from '../colorData/store.ts'
import { readRecord } from '../record/read.ts'
import type { ExtensionHost } from '../extension/host.ts'

type SourceHost = Pick<ExtensionHost, 'extensionUri'>

type SourceChange = (source: unknown) => Readonly<Record<string, unknown>>

const hexPattern = /^[\da-f]{8}$/iv

async function runAfter<T_Result>(
  earlier: Readonly<Promise<unknown>> | undefined,
  task: () => Promise<T_Result>
): Promise<T_Result> {
  await Promise.allSettled([earlier])
  return await task()
}

export class ColorBranchesSource {
  readonly #host: SourceHost

  #lastTask: Promise<unknown> | undefined

  #readOnlyReason: string | undefined

  readonly #savingKey: string[] = []

  #value: unknown

  public constructor(host: SourceHost) {
    this.#host = host
  }

  public get readOnlyReason(): string | undefined {
    return this.#readOnlyReason
  }

  public get value(): unknown {
    return this.#value
  }

  public async edit(fullKey: string, hex: string): Promise<undefined> {
    if (isDefaultColorValue(hex)) {
      await this.#saveLeaf(fullKey, (source) =>
        withUpdatedLeafColor(source, fullKey, DEFAULT_COLOR_VALUE)
      )
    } else if (hexPattern.test(hex)) {
      await this.#saveLeaf(fullKey, (source) =>
        withUpdatedLeafColor(source, fullKey, hex)
      )
    }
  }

  public async exportToClipboard(): Promise<undefined> {
    await exportColorDataToClipboard(this.#value)
  }

  public async importFromClipboard(): Promise<undefined> {
    const imported = await importColorDataFromClipboard()
    await this.#save(() => imported)
  }

  public isSaving(fullKey: string): boolean {
    return this.#savingKey.includes(fullKey)
  }

  public async load(): Promise<undefined> {
    await this.#enqueue(async () => {
      await this.#read()
    })
  }

  public async refresh(): Promise<ColorChange> {
    return await this.#enqueue(async () => {
      const previous = this.#value
      await this.#read()
      return { next: this.#value, previous }
    })
  }

  public async remove(fullKey: string): Promise<string | undefined> {
    const inherited = findInheritedColor(fullKey)
    await this.#saveLeaf(fullKey, (source) => withRemovedLeaf(source, fullKey))
    if (inherited !== undefined) {
      this.#value = { ...readRecord(this.#value), [fullKey]: inherited }
    }
    return inherited
  }

  async #enqueue<T_Result>(task: () => Promise<T_Result>): Promise<T_Result> {
    const run = runAfter(this.#lastTask, task)
    this.#lastTask = run
    return await run
  }

  async #read(): Promise<undefined> {
    const [value, reason] = await Promise.all([
      loadColorData(this.#host),
      findReadOnlyReason(),
    ])
    this.#value = value
    this.#readOnlyReason = reason
  }

  async #save(change: SourceChange): Promise<undefined> {
    await this.#enqueue(async () => {
      const next = change(this.#value)
      await saveColorData({ next, previous: this.#value })
      this.#value = next
    })
  }

  async #saveLeaf(fullKey: string, change: SourceChange): Promise<undefined> {
    this.#savingKey.push(fullKey)
    try {
      await this.#save(change)
    } finally {
      this.#savingKey.splice(this.#savingKey.indexOf(fullKey), 1)
    }
  }
}
