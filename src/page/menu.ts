import { requirePageElement } from './element/require.ts'

export class PageMenu {
  readonly #button: HTMLButtonElement

  readonly #dropdown: HTMLElement

  public constructor(name: 'menu' | 'settings') {
    this.#button = requirePageElement(`#${name}-button`, HTMLButtonElement)
    this.#dropdown = requirePageElement(`#${name}-dropdown`, HTMLElement)
  }

  public close(): undefined {
    if (this.#dropdown.contains(document.activeElement)) {
      this.#button.focus()
    }
    this.#hide()
  }

  public watch(): undefined {
    this.#button.addEventListener('click', () => {
      this.#toggle()
    })
    document.addEventListener('click', (event) => {
      const path = event.composedPath()
      if (!path.includes(this.#button) && !path.includes(this.#dropdown)) {
        this.close()
      }
    })
    document.addEventListener('keydown', ({ key }) => {
      if (key === 'Escape') {
        this.close()
      }
    })
    window.addEventListener('blur', () => {
      this.#hide()
    })
  }

  #hide(): undefined {
    this.#dropdown.classList.add('hidden')
    this.#button.setAttribute('aria-expanded', 'false')
  }

  #open(): undefined {
    this.#dropdown.classList.remove('hidden')
    this.#button.setAttribute('aria-expanded', 'true')
  }

  #toggle(): undefined {
    if (this.#button.getAttribute('aria-expanded') === 'true') {
      this.close()
    } else {
      this.#open()
    }
  }
}
