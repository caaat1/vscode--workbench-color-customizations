import { registryMeta } from '@fibber/workbench-color-customizations-hwb/registry'

import { renderColorEditorHtml } from '../../../../src/webviewRender/colorEditor.ts'
import type { ColorEditorOption } from '../../../../src/webviewRender/option.ts'
import { buildFixtureRegistry } from '../registry.ts'
import { fixtureSource } from '../source.ts'

type FixtureOption = Readonly<Partial<ColorEditorOption>>

const immediateDebounceMs = 300

const styleNameList = [
  'branch.css',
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
    colorModel: 'hex',
    commitMode: 'immediate',
    cspSource: origin,
    headingTitle: undefined,
    immediateDebounceMs,
    isReadOnly: false,
    registry: buildFixtureRegistry(),
    registryMeta,
    scriptSource: `${origin}/out/page/script.js`,
    settingTarget: { colorModel: 'user', commitMode: 'user' },
    source: fixtureSource,
    styleSource: styleNameList.map((name) => `${origin}/public/style/${name}`),
    warning: [],
    ...option,
  })
}

export { renderFixtureHtml }
export type { FixtureOption }
