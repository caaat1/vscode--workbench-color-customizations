export const colorModelList = ['hex', 'rgb', 'hsl', 'hwb'] as const

export type ColorModel = (typeof colorModelList)[number]
