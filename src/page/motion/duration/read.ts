const reducedClass = 'vscode-reduce-motion'
const reducedQuery = '(prefers-reduced-motion: reduce)'

export function readPageMotionDuration(ms: number): number {
  if (
    document.body.classList.contains(reducedClass) ||
    globalThis.matchMedia(reducedQuery).matches
  ) {
    return 0
  }
  return ms
}
