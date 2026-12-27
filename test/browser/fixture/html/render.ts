import { registryMeta } from '@fibber/hwb-workbench/registry'

import { renderColorEditorHtml } from '../../../../src/webviewRender/colorEditor.ts'
import type { ColorEditorOption } from '../../../../src/webviewRender/option.ts'
import { buildFixtureRegistry } from '../registry.ts'
import { fixtureSource } from '../source.ts'

type FixtureOption = Readonly<Partial<ColorEditorOption>>

const immediateDebounceMs = 300

const styleNameList = [
  'branch.css',
  'cover.css',
  'leaf.css',
  'page.css',
  'scroll.css',
  'services.css',
  'services/menu.css',
  'veil.css',
]

function renderFixtureHtml(origin: string, option: FixtureOption): string {
  return renderColorEditorHtml({
    about: 'About text',
    commitMode: 'immediate',
    cspSource: origin,
    headingTitle: undefined,
    immediateDebounceMs,
    isReadOnly: false,
    logoSource: `${origin}/public/image/logo/hueRing.svg`,
    registry: buildFixtureRegistry(),
    registryMeta,
    representation: 'hex',
    scriptSource: `${origin}/out/page/script.js`,
    settingTarget: { commitMode: 'user', representation: 'user' },
    source: fixtureSource,
    styleSource: styleNameList.map((name) => `${origin}/public/style/${name}`),
    warning: undefined,
    ...option,
  })
}

export { renderFixtureHtml }
export type { FixtureOption }
