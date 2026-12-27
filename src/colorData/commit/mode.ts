export const commitModeList = ['immediate', 'onBlurOrEnter'] as const

export type CommitMode = (typeof commitModeList)[number]
