import { FileType, Uri, workspace } from 'vscode'

import { compareText } from '../../../text/compare.ts'

const folderName = '.workbench-color-customization-backup'
const rollingLimit = 3
const genesisPrefix = 'genesis-'
const ignoreName = '.gitignore'
const ignoreText = '*\n'
const formerExtension = '.json'
const backupSuffix = '.backup'
const backupExtension = `${formerExtension}${backupSuffix}`

function writeTimestamp(): string {
  const now = new Date()
  return now.toISOString().replaceAll(/[.:]/gv, '-')
}

async function copyTo(
  source: Readonly<Uri>,
  target: Readonly<Uri>
): Promise<undefined> {
  await workspace.fs.copy(source, target, { overwrite: true })
}

async function renameFormer(folder: Readonly<Uri>): Promise<undefined> {
  const entry = await workspace.fs.readDirectory(folder)
  const former = entry
    .filter(
      ([name, type]) => type === FileType.File && name.endsWith(formerExtension)
    )
    .map(([name]) => name)
  await Promise.all(
    former.map(async (name) => {
      await workspace.fs.rename(
        Uri.joinPath(folder, name),
        Uri.joinPath(folder, `${name}${backupSuffix}`),
        { overwrite: true }
      )
    })
  )
}

async function writeGenesis(
  settingsUri: Readonly<Uri>,
  folder: Readonly<Uri>
): Promise<undefined> {
  const entry = await workspace.fs.readDirectory(folder)
  if (entry.every(([name]) => !name.startsWith(genesisPrefix))) {
    await copyTo(
      settingsUri,
      Uri.joinPath(
        folder,
        `${genesisPrefix}${writeTimestamp()}${backupExtension}`
      )
    )
  }
}

async function writeIgnore(folder: Readonly<Uri>): Promise<undefined> {
  await workspace.fs.writeFile(
    Uri.joinPath(folder, ignoreName),
    Buffer.from(ignoreText, 'utf8')
  )
}

async function removeExcess(folder: Readonly<Uri>): Promise<undefined> {
  const entry = await workspace.fs.readDirectory(folder)
  const rolling = entry
    .filter(
      ([name, type]) =>
        type === FileType.File &&
        name !== ignoreName &&
        !name.startsWith(genesisPrefix)
    )
    .map(([name]) => name)
    .toSorted(compareText)
  await Promise.all(
    rolling.slice(0, -rollingLimit).map(async (name) => {
      await workspace.fs.delete(Uri.joinPath(folder, name))
    })
  )
}

export async function writeBackup(
  settingsUri: Readonly<Uri>
): Promise<undefined> {
  const folder = Uri.joinPath(settingsUri, '..', folderName)
  await workspace.fs.createDirectory(folder)
  await writeIgnore(folder)
  await renameFormer(folder)
  await writeGenesis(settingsUri, folder)
  await copyTo(
    settingsUri,
    Uri.joinPath(folder, `${writeTimestamp()}${backupExtension}`)
  )
  await removeExcess(folder)
}
