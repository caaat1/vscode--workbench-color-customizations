import type { WebviewMessage } from '../webviewMessage.ts'

import { watchPageCommand } from './command/watch.ts'
import { watchPageCover } from './cover/watch.ts'
import { connectPageHost } from './host/connect.ts'
import { PageMenu } from './menu.ts'
import { watchPageRow } from './row/watch.ts'
import { PageScroll } from './scroll.ts'
import { PageSearch } from './search.ts'
import { PageTree } from './tree.ts'
import { liftPageVeilOnceLoaded } from './veil/lift.ts'

liftPageVeilOnceLoaded()
watchPageCover()

const host = connectPageHost()
const menuList = [new PageMenu('menu'), new PageMenu('settings')]
const scroll = new PageScroll()
const tree = new PageTree()
const search = new PageSearch(() => {
  tree.refresh()
})

function post(message: WebviewMessage): undefined {
  host.postMessage(message)
}

watchPageRow(post)
watchPageCommand(post, () => {
  for (const menu of menuList) {
    menu.close()
  }
})
for (const menu of menuList) {
  menu.watch()
}
tree.watch()
scroll.watch()
search.watch()
