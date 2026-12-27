import { readPageMotionDuration } from '../motion/duration/read.ts'

import type { PageScrollGlideRun } from './glide/run.ts'

const durationMs = 300
const easePower = 3

export class PageScrollGlide {
  readonly #content: HTMLElement

  readonly #rest: () => undefined

  #runCount = 0

  public constructor(content: HTMLElement, rest: () => undefined) {
    this.#content = content
    this.#rest = rest
  }

  public get isMoving(): boolean {
    return this.#runCount > 0
  }

  public start(readTarget: () => number): undefined {
    this.#runCount += 1
    const run = {
      readTarget,
      start: this.#content.scrollTop,
      startTime: performance.now(),
    }
    if (readPageMotionDuration(durationMs) === 0) {
      this.#content.scrollTo(0, this.#readReachable(run))
      this.#finish(run)
    } else {
      this.#request(run)
    }
  }

  #finish(run: PageScrollGlideRun): undefined {
    this.#runCount -= 1
    if (this.isMoving) {
      return
    }

    this.#rest()
    this.#content.scrollTo(0, this.#readReachable(run))
  }

  #readReachable({ readTarget }: PageScrollGlideRun): number {
    const { clientHeight, scrollHeight } = this.#content
    const end = scrollHeight - clientHeight
    return Math.max(0, Math.min(readTarget(), end))
  }

  #request(run: PageScrollGlideRun): undefined {
    requestAnimationFrame((now) => {
      this.#step(now, run)
    })
  }

  #step(now: number, run: PageScrollGlideRun): undefined {
    const progress = Math.min((now - run.startTime) / durationMs, 1)
    const eased = 1 - (1 - progress) ** easePower
    this.#content.scrollTo(
      0,
      run.start + (this.#readReachable(run) - run.start) * eased
    )
    if (progress < 1) {
      this.#request(run)
    } else {
      this.#finish(run)
    }
  }
}
