import type { ColorRepresentation } from '../../colorData/representation.ts'
import { listPageColorChannel } from '../color/channel/list.ts'
import type { PageColorPosition } from '../color/position.ts'
import { readPageColorPosition } from '../color/position/read.ts'
import { writePageColorPosition } from '../color/position/write.ts'
import { listPageElement } from '../element/list.ts'

import { PageRowSlot } from './slot.ts'

type PageRowChannelListener = Readonly<{
  release: () => undefined
  restore: () => undefined
  slide: () => undefined
  type: () => undefined
}>

export class PageRowChannel {
  #position: PageColorPosition

  #representation: ColorRepresentation = 'hex'

  readonly #slot: readonly PageRowSlot[]

  public constructor(item: HTMLElement, hex: string) {
    this.#position = readPageColorPosition(hex, this.#representation)
    this.#slot = listPageElement('.channel', HTMLElement, item).map(
      (each) => new PageRowSlot(each)
    )
  }

  public choose(representation: ColorRepresentation): undefined {
    const hex = this.writeHex()
    this.#representation = representation
    for (const [index, channel] of listPageColorChannel(
      representation
    ).entries()) {
      this.#slot.at(index)?.label(channel)
    }
    this.reset(hex)
  }

  public disable(): undefined {
    for (const slot of this.#slot) {
      slot.disable()
    }
  }

  public reset(hex: string): undefined {
    this.#position = readPageColorPosition(hex, this.#representation)
    this.#show()
  }

  public show(hex: string): undefined {
    if (hex === this.writeHex()) {
      this.#show()
    } else {
      this.reset(hex)
    }
  }

  public watch(listener: PageRowChannelListener): undefined {
    for (const [index, slot] of this.#slot.entries()) {
      slot.watch({
        leave: () => {
          this.#show()
        },
        moveNumber: (value) => {
          this.#position = this.#position.with(index, value)
          slot.showSlider(value)
          listener.type()
        },
        moveSlider: (value) => {
          this.#position = this.#position.with(index, value)
          slot.showNumber(value)
          listener.slide()
        },
        release: listener.release,
        restore: listener.restore,
      })
    }
  }

  public writeHex(): string {
    return writePageColorPosition(this.#position, this.#representation)
  }

  #show(): undefined {
    for (const [index, slot] of this.#slot.entries()) {
      const value = this.#position.at(index) ?? 0
      slot.showNumber(value)
      slot.showSlider(value)
    }
  }
}
