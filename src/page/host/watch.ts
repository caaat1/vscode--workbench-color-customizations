import { isHostMessage } from '../../hostMessage.ts'
import type { PageRow } from '../row.ts'

export function watchPageHost(
  row: readonly Readonly<Pick<PageRow, 'fullKey' | 'show'>>[]
): undefined {
  window.addEventListener('message', ({ data }) => {
    if (!isHostMessage(data)) {
      return
    }

    const { fullKey, text } = data
    row.find((each) => each.fullKey === fullKey)?.show(text)
  })
}
