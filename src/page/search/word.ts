export function listPageSearchWord(text: string): readonly string[] {
  return text
    .toLowerCase()
    .split(/\s+/v)
    .filter((word) => word !== '')
}
