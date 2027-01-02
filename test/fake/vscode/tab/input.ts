class FakeTabInputWebview {
  public readonly viewType: string

  public constructor(viewType: string) {
    this.viewType = viewType
  }
}

type FakeTab = Readonly<{ input: unknown }>

export { FakeTabInputWebview }
export type { FakeTab }
