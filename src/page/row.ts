import type { CommitMode } from '../colorData/commit/mode.ts'
import { DEFAULT_COLOR_VALUE } from '../colorData/default.ts'

import type { PageColorRepresentation } from './color/representation.ts'
import { listPageElement } from './element/list.ts'
import { requirePageElement } from './element/require.ts'
import type { PageOption } from './option.ts'
import type { PagePost } from './post.ts'
import type { PageRowSnapshot } from './row/snapshot.ts'
import { PageRowField } from './row/field.ts'
import { isPageRowTypingOverlong } from './row/typing/overlong.ts'
import type { PageRowValue } from './row/value.ts'
import { createPageRowMessage } from './row/message/create.ts'
import { writePageRowValueId } from './row/value/id/write.ts'

export class PageRow {
  #commitMode: CommitMode

  #entered: PageRowSnapshot

  readonly #field: PageRowField

  #hasPosted = false

  readonly #input: HTMLInputElement

  readonly #item: HTMLElement

  readonly #option: PageOption

  readonly #post: PagePost

  #savedId: string

  #timer: number | undefined

  public constructor(item: HTMLElement, option: PageOption, post: PagePost) {
    const { commitMode } = option
    this.#commitMode = commitMode
    this.#item = item
    this.#option = option
    this.#post = post
    this.#field = new PageRowField(item)
    this.#input = requirePageElement('.rgb-input', HTMLInputElement, item)
    this.#entered = this.#field.takeSnapshot()
    this.#savedId = writePageRowValueId(this.#field.readValue())
  }

  public get fullKey(): string {
    return this.#input.dataset['fullKey'] ?? ''
  }

  get #isImmediate(): boolean {
    return this.#commitMode === 'immediate'
  }

  public chooseCommitMode(commitMode: CommitMode): undefined {
    this.#commitMode = commitMode
  }

  public show(text: string): undefined {
    clearTimeout(this.#timer)
    this.#field.write(text)
    this.#field.format()
    this.#field.showSlider()
    this.#entered = this.#field.takeSnapshot()
    this.#savedId = writePageRowValueId(this.#field.showValue())
  }

  public showRepresentation(
    representation: PageColorRepresentation
  ): undefined {
    this.#field.showRepresentation(representation)
  }

  public watch(): undefined {
    if (this.#option.isReadOnly) {
      this.#disable()
    } else {
      this.#watchInput()
      this.#watchEnter()
      this.#watchLeave()
      this.#watchSlider()
      this.#watchButton()
    }
  }

  #change(): undefined {
    if (this.#isImmediate || !this.#item.contains(document.activeElement)) {
      this.#commit()
    } else {
      this.#field.showValue()
    }
  }

  #commit(): undefined {
    clearTimeout(this.#timer)
    const value = this.#field.showValue()
    if (writePageRowValueId(value) !== this.#savedId) {
      this.#send(value)
    }
  }

  #commitAgain(): undefined {
    if (this.#hasPosted) {
      this.#send(this.#field.readValue())
    } else {
      this.#commit()
    }
  }

  #commitSoon(): undefined {
    clearTimeout(this.#timer)
    if (this.#option.immediateDebounceMs > 0) {
      this.#timer = setTimeout(() => {
        this.#commit()
      }, this.#option.immediateDebounceMs)
    } else {
      this.#commit()
    }
  }

  #disable(): undefined {
    this.#input.readOnly = true
    for (const slider of this.#listSlider()) {
      slider.disabled = true
    }
    for (const button of listPageElement(
      '.default-button, .remove-button',
      HTMLButtonElement,
      this.#item
    )) {
      button.disabled = true
    }
  }

  #leaveOrShake(): undefined {
    if (this.#field.showValue().kind === 'invalid') {
      this.#field.shake()
    } else {
      this.#commitAgain()
      this.#input.blur()
    }
  }

  #listSlider(): readonly HTMLInputElement[] {
    return listPageElement('.slider', HTMLInputElement, this.#item)
  }

  #restore(): undefined {
    clearTimeout(this.#timer)
    this.#field.restore(this.#entered)
    this.#change()
  }

  #send(value: PageRowValue): undefined {
    clearTimeout(this.#timer)
    const message = createPageRowMessage(this.fullKey, value)
    if (message === undefined) {
      return
    }

    this.#hasPosted = true
    this.#savedId = writePageRowValueId(value)
    this.#post(message)
  }

  #watchButton(): undefined {
    const remove = requirePageElement(
      '.remove-button',
      HTMLButtonElement,
      this.#item
    )
    remove.addEventListener('mousedown', (event) => {
      event.preventDefault()
    })
    remove.addEventListener('click', () => {
      this.#field.write('')
      this.#change()
    })
    requirePageElement(
      '.default-button',
      HTMLButtonElement,
      this.#item
    ).addEventListener('click', () => {
      this.#field.write(DEFAULT_COLOR_VALUE)
      this.#change()
    })
  }

  #watchEnter(): undefined {
    this.#item.addEventListener('focusin', ({ relatedTarget }) => {
      if (
        !(relatedTarget instanceof Node) ||
        !this.#item.contains(relatedTarget)
      ) {
        this.#entered = this.#field.takeSnapshot()
      }
    })
  }

  #watchInput(): undefined {
    this.#input.addEventListener('beforeinput', (event) => {
      if (isPageRowTypingOverlong(this.#input, event)) {
        event.preventDefault()
      }
    })
    this.#input.addEventListener('input', () => {
      this.#field.showValue()
      this.#field.showSlider()
      if (this.#isImmediate) {
        this.#commitSoon()
      }
    })
    this.#input.addEventListener('keydown', ({ key }) => {
      if (key === 'Enter') {
        this.#leaveOrShake()
      } else if (key === 'Escape') {
        this.#restore()
      }
    })
  }

  #watchLeave(): undefined {
    this.#item.addEventListener('focusout', ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && this.#item.contains(relatedTarget)) {
        return
      }

      this.#commit()
      this.#field.format()
    })
  }

  #watchSlider(): undefined {
    for (const slider of this.#listSlider()) {
      slider.addEventListener('input', () => {
        this.#field.copySlider()
      })
      slider.addEventListener('change', () => {
        if (this.#isImmediate) {
          this.#commit()
        }
      })
      slider.addEventListener('keydown', ({ key }) => {
        if (key === 'Enter') {
          slider.blur()
        }
      })
    }
  }
}
