export class PageTreeSlip {
  readonly #content: HTMLElement

  #line: Element | undefined

  public constructor(content: HTMLElement) {
    this.#content = content
  }

  public watch(): undefined {
    for (const type of ['mousedown', 'click'] as const) {
      this.#content.addEventListener(
        type,
        (event) => {
          const { detail, target } = event
          if (
            !(target instanceof HTMLElement) ||
            !this.#isSlip(target, detail)
          ) {
            return
          }

          event.preventDefault()
          event.stopPropagation()
        },
        { capture: true }
      )
    }
  }

  #isSlip(target: HTMLElement, clickCount: number): boolean {
    const line = target.closest('summary') ?? undefined
    if (clickCount <= 1) {
      this.#line = line
    }
    return this.#line !== undefined && this.#line !== line
  }
}
