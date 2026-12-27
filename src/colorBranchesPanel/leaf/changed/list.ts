import { type ColorChange, listColorEdits } from '../../../colorData/change.ts'
import { isShapeChanged } from '../../shape/isChanged.ts'

type ChangedLeaf = Readonly<{
  fullKey: string
  value: string | undefined
}>

function readText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    return value
  }
  return undefined
}

function listChangedLeaf(
  change: ColorChange
): readonly ChangedLeaf[] | undefined {
  if (isShapeChanged(change)) {
    return undefined
  }
  return listColorEdits(change).map(({ key, value }) => ({
    fullKey: key,
    value: readText(value),
  }))
}

export { listChangedLeaf }
export type { ChangedLeaf }
