import { readColorRepresentation } from '../../colorData/representation/read.ts'
import { requirePageElement } from '../element/require.ts'
import type { PagePost } from '../post.ts'
import type { PageRow } from '../row.ts'

export function watchPageRepresentation(
  row: readonly Readonly<Pick<PageRow, 'showRepresentation'>>[],
  post: PagePost
): undefined {
  const select = requirePageElement('#representation-select', HTMLSelectElement)
  function show(): undefined {
    const representation = readColorRepresentation(select.value)
    document.body.dataset['representation'] = representation
    for (const each of row) {
      each.showRepresentation(representation)
    }
  }
  show()
  select.addEventListener('change', () => {
    show()
    const value = readColorRepresentation(select.value)
    post({ command: 'settingChosen', key: 'representation', value })
  })
}
