import { env } from 'vscode'

import { readRecord } from '../../record/read.ts'
import type { UnknownRecord } from '../../record.ts'
import { parseColorCustomizationsJson } from '../importExport.ts'

const jsonIndent = 2

async function exportColorDataToClipboard(source: unknown): Promise<undefined> {
  await env.clipboard.writeText(
    JSON.stringify(readRecord(source), undefined, jsonIndent)
  )
}

async function importColorDataFromClipboard(): Promise<UnknownRecord> {
  return parseColorCustomizationsJson(await env.clipboard.readText())
}

export { exportColorDataToClipboard, importColorDataFromClipboard }
