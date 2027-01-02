import { format, types } from 'node:util'

export function readErrorText(error: unknown): string {
  if (types.isNativeError(error)) {
    return error.message
  }
  return format('%s', error)
}
