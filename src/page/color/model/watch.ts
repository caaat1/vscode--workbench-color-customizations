import { readColorModel } from '../../../colorData/model/read.ts'
import { requirePageElement } from '../../element/require.ts'
import type { PagePost } from '../../post.ts'
import type { PageRow } from '../../row.ts'

export function watchPageColorModel(
  row: readonly Readonly<Pick<PageRow, 'showColorModel'>>[],
  post: PagePost
): undefined {
  const select = requirePageElement('#color-model-select', HTMLSelectElement)
  function show(): undefined {
    const colorModel = readColorModel(select.value)
    document.body.dataset['colorModel'] = colorModel
    for (const each of row) {
      each.showColorModel(colorModel)
    }
  }
  show()
  select.addEventListener('change', () => {
    show()
    const value = readColorModel(select.value)
    post({ command: 'settingChosen', key: 'colorModel', value })
  })
}
