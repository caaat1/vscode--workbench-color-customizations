import { registryMeta } from '@fibber/hwb-workbench/registry'

import { message } from '../message.ts'
import { readRecord } from '../record/read.ts'

const defaultName = 'workbench-color-customizations'

function readText(value: unknown, fallback: string): string {
  if (typeof value === 'string') {
    return value
  }
  return fallback
}

function writeDescription(description: string): string {
  if (description === '') {
    return ''
  }
  return message.about.description(description)
}

export function writeAbout(packageJson: unknown): string {
  const { lastVerified, source } = registryMeta
  const { description, name, version } = readRecord(packageJson)
  return [
    message.about.title(
      readText(name, defaultName),
      readText(version, message.about.versionUnknown)
    ),
    writeDescription(readText(description, '')),
    message.about.registry(lastVerified, source.version),
  ].join('')
}
