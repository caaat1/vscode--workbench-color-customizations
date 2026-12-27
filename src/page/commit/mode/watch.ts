import { readCommitMode } from '../../../colorData/commit/mode/read.ts'
import { findPageElement } from '../../element/find.ts'
import type { PagePost } from '../../post.ts'
import type { PageRow } from '../../row.ts'

export function watchPageCommitMode(
  row: readonly Readonly<Pick<PageRow, 'chooseCommitMode'>>[],
  post: PagePost
): undefined {
  const select = findPageElement('#commit-mode-select', HTMLSelectElement)
  select?.addEventListener('change', () => {
    const commitMode = readCommitMode(select.value)
    for (const each of row) {
      each.chooseCommitMode(commitMode)
    }
    post({ command: 'settingChosen', key: 'commitMode', value: commitMode })
  })
}
