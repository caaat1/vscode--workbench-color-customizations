import type { ColorEditorOption } from '../webviewRender/option.ts'

export type ColorBranchesContent = Omit<
  ColorEditorOption,
  'about' | 'cspSource' | 'logoSource' | 'scriptSource' | 'styleSource'
>
