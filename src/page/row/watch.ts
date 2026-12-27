import { watchPageCommitMode } from '../commit/mode/watch.ts'
import { listPageElement } from '../element/list.ts'
import { watchPageHost } from '../host/watch.ts'
import { readPageOption } from '../option/read.ts'
import type { PagePost } from '../post.ts'
import { watchPageColorModel } from '../color/model/watch.ts'
import { PageRow } from '../row.ts'

import { watchPageRowLine } from './line.ts'
import { PageRowOpener } from './opener.ts'

export function watchPageRow(post: PagePost): undefined {
  const opener = new PageRowOpener()
  const option = readPageOption()
  const row = listPageElement('.entry.leaf', HTMLElement).map(
    (item) => new PageRow(item, option, post)
  )
  for (const each of row) {
    each.watch()
  }
  opener.watch()
  watchPageRowLine()
  watchPageCommitMode(row, post)
  watchPageHost(row)
  watchPageColorModel(row, post)
}
