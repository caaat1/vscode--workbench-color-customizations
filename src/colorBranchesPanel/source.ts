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

export class ColorBranchesSource {
  readonly #host: SourceHost

  #lastSave: Promise<undefined> | undefined

  #readOnlyReason: string | undefined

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
      await this.#save((source) =>
        withUpdatedLeafColor(source, fullKey, DEFAULT_COLOR_VALUE)
      )
    } else if (hexPattern.test(hex)) {
      await this.#save((source) => withUpdatedLeafColor(source, fullKey, hex))
    }
  }

  public async exportToClipboard(): Promise<undefined> {
    await exportColorDataToClipboard(this.#value)
  }

  public async importFromClipboard(): Promise<undefined> {
    const imported = await importColorDataFromClipboard()
    await this.#save(() => imported)
  }

  public async load(): Promise<undefined> {
    const [value, reason] = await Promise.all([
      loadColorData(this.#host),
      findReadOnlyReason(),
    ])
    this.#value = value
    this.#readOnlyReason = reason
  }

  public async remove(fullKey: string): Promise<string | undefined> {
    const inherited = findInheritedColor(fullKey)
    await this.#save((source) => withRemovedLeaf(source, fullKey))
    if (inherited !== undefined) {
      this.#value = { ...readRecord(this.#value), [fullKey]: inherited }
    }
    return inherited
  }

  async #save(change: SourceChange): Promise<undefined> {
    const earlier = this.#lastSave
    this.#lastSave = this.#saveAfter(async () => {
      await Promise.allSettled([earlier])
    }, change)
    await this.#lastSave
  }

  async #saveAfter(
    wait: () => Promise<undefined>,
    change: SourceChange
  ): Promise<undefined> {
    await wait()
    const next = change(this.#value)
    await saveColorData({ next, previous: this.#value })
    this.#value = next
  }
}
