import { registryMeta } from '@fibber/workbench-color-customizations-hwb/registry'

import { message } from '../message.ts'
import { readRecord } from '../record/read.ts'

const defaultName = 'Workbench Color Editor'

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
  const { description, displayName, version } = readRecord(packageJson)
  return [
    message.about.title(
      readText(displayName, defaultName),
      readText(version, message.about.versionUnknown)
    ),
    writeDescription(readText(description, '')),
    message.about.registry(lastVerified, source.version),
  ].join('')
}
