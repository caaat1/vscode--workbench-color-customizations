import { Uri, workspace } from 'vscode'

import type { ExtensionHost } from '../../extension/host.ts'

type MockHost = Pick<ExtensionHost, 'extensionUri'>

function readMockUri({ extensionUri }: MockHost): Uri {
  return Uri.joinPath(extensionUri, 'color', 'customizations', 'mock.json')
}

export async function loadMockColorData(host: MockHost): Promise<unknown> {
  const byte = await workspace.fs.readFile(readMockUri(host))
  return JSON.parse(Buffer.from(byte).toString('utf8'))
}
