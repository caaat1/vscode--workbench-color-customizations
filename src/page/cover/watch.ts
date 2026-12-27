import { requirePageElement } from '../element/require.ts'

export function watchPageCover(): undefined {
  const cover = requirePageElement('#cover-page', HTMLElement)
  const watching = new AbortController()
  const { signal } = watching
  function dismiss(): undefined {
    cover.classList.add('hidden')
    watching.abort()
  }
  cover.addEventListener('click', dismiss, { signal })
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return
      }

      event.preventDefault()
      dismiss()
    },
    { signal }
  )
}
