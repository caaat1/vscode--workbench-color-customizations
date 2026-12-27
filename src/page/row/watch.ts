import { watchPageCommitMode } from '../commit/mode/watch.ts'
import { listPageElement } from '../element/list.ts'
import { watchPageHost } from '../host/watch.ts'
import { readPageOption } from '../option/read.ts'
import type { PagePost } from '../post.ts'
import { watchPageRepresentation } from '../representation/watch.ts'
import { PageRow } from '../row.ts'

export function watchPageRow(post: PagePost): undefined {
  const option = readPageOption()
  const row = listPageElement('.entry.leaf', HTMLElement).map(
    (item) => new PageRow(item, option, post)
  )
  for (const each of row) {
    each.watch()
  }
  watchPageCommitMode(row, post)
  watchPageHost(row)
  watchPageRepresentation(row, post)
}
