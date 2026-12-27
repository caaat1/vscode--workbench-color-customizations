export class PagePress {
  #isHeld = false

  readonly #release: () => undefined

  public constructor(release: () => undefined) {
    this.#release = release
  }

  public get isHeld(): boolean {
    return this.#isHeld
  }

  public watch(): undefined {
    globalThis.addEventListener('pointerdown', () => {
      this.#isHeld = true
    })
    for (const type of ['pointercancel', 'pointerup'] as const) {
      globalThis.addEventListener(type, () => {
        this.#isHeld = false
        this.#release()
      })
    }
  }
}
