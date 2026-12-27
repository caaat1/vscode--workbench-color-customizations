export const colorRepresentationList = ['hex', 'rgb', 'hsl', 'hwb'] as const

export type ColorRepresentation = (typeof colorRepresentationList)[number]
