import assert from 'node:assert/strict'
import { test } from 'node:test'

import { colorRepresentationList } from '../../../../../src/colorData/representation.ts'
import { readPageColorPosition } from '../../../../../src/page/color/position/read.ts'
import { writePageColorPosition } from '../../../../../src/page/color/position/write.ts'

const byteList = ['00', '01', '1e', '1f', '5a', '80', 'cc', 'fe', 'ff']
const hexList = byteList.flatMap((red) =>
  byteList.flatMap((green) =>
    byteList.flatMap((blue) =>
      byteList.map((alpha) => red + green + blue + alpha)
    )
  )
)

await Promise.all(
  colorRepresentationList.map(async (representation) => {
    await test(`every color survives its ${representation} sliders`, () => {
      const changed = hexList.filter(
        (hex) =>
          writePageColorPosition(
            readPageColorPosition(hex, representation),
            representation
          ) !== hex
      )
      assert.deepEqual(changed, [])
    })
  })
)

await test('the sliders of a color, by representation', () => {
  const position = colorRepresentationList.map((representation) =>
    readPageColorPosition('2d5a87cc', representation).map((each) =>
      Math.round(each)
    )
  )
  assert.deepEqual(position, [
    [45, 90, 135, 204],
    [45, 90, 135, 80],
    [210, 50, 35, 80],
    [210, 18, 47, 80],
  ])
})
