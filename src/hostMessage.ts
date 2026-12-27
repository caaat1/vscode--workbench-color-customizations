import { isRecord } from './record/is.ts'

export type HostMessage = Readonly<{
  command: 'leafShown'
  fullKey: string
  text: string
}>

export function isHostMessage(value: unknown): value is HostMessage {
  return (
    isRecord(value) &&
    value['command'] === 'leafShown' &&
    typeof value['fullKey'] === 'string' &&
    typeof value['text'] === 'string'
  )
}
