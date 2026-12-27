export const colorRepresentationList = ['hex', 'rgb', 'hsl'] as const

export type ColorRepresentation = (typeof colorRepresentationList)[number]
