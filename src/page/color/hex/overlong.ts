const overlong = /^\s*#?[\da-f]{8}./iv

export function isPageColorHexOverlong(text: string): boolean {
  return overlong.test(text)
}
