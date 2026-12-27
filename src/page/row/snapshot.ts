type PageRowExact = Readonly<{ hex: string; text: string }>

type PageRowSnapshot = Readonly<{
  exact: PageRowExact | undefined
  text: string
}>

export type { PageRowExact, PageRowSnapshot }
