import { HttpErrorResponse } from '@angular/common/http'
import { type Signal, computed, signal } from '@angular/core'
import type { AnswerDraft } from '@property/checklist-form'
import { isConflict } from '@property/tenancy'

export interface Save {
  readonly answer: AnswerDraft
  /** Stays the same when we try again, so the backend knows a save that already arrived. */
  readonly saveId: string
}

/**
 * - `saving`: there are changes, and we save them
 * - `failed`: we try again by ourselves
 * - `conflict`: somebody else saved, so these answers are out of date
 * - `refused`: trying again does not help
 */
export type SaveState = 'saved' | 'saving' | 'failed' | 'conflict' | 'refused'

const DELAY = 600
const RETRY_DELAYS = [2_000, 5_000, 15_000, 30_000]

/**
 * Saves answers while people work. It sends one at a time, because each save needs the version that
 * the save before it gave.
 */
export class Autosave {
  // The answers that we have sent, or are sending. What differs from them still has to go.
  private readonly taken = signal<readonly AnswerDraft[]>([])
  private readonly current = signal<Save | undefined>(undefined)
  private readonly problem = signal<
    'failed' | 'conflict' | 'refused' | undefined
  >(undefined)

  private running: Promise<void> | undefined
  private timer: ReturnType<typeof setTimeout> | undefined
  private failures = 0
  private isStopped = false

  readonly hasUnsaved = computed(
    () => this.current() !== undefined || this.nextIndex() >= 0,
  )
  readonly state = computed(
    (): SaveState => this.problem() ?? (this.hasUnsaved() ? 'saving' : 'saved'),
  )

  /**
   * @param answers What people see. The items never change their order.
   * @param lastVersion The version that these answers come from.
   * @param send Saves one answer, and gives the new version.
   */
  constructor(
    private readonly answers: Signal<readonly AnswerDraft[]>,
    private lastVersion: number,
    private readonly send: (save: Save, version: number) => Promise<number>,
  ) {
    this.taken.set(answers())
  }

  get version(): number {
    return this.lastVersion
  }

  /** Call it after each change. It saves when people pause. */
  changed() {
    // After a failure, the next try takes this change with it.
    if (this.hasUnsaved() && !this.problem()) this.schedule(DELAY)
  }

  /** Saves everything now. Gives whether that worked. */
  async flush(): Promise<boolean> {
    clearTimeout(this.timer)
    await this.running
    if (this.hasUnsaved() && !this.isBlocked()) {
      clearTimeout(this.timer)
      await this.start()
    }
    return !this.hasUnsaved()
  }

  /** Stops waiting for changes. A save that is on its way still arrives. */
  stop() {
    this.isStopped = true
    clearTimeout(this.timer)
  }

  private isBlocked(): boolean {
    return this.problem() === 'conflict' || this.problem() === 'refused'
  }

  private schedule(delay: number) {
    clearTimeout(this.timer)
    if (!this.isStopped) this.timer = setTimeout(() => this.start(), delay)
  }

  private start(): Promise<void> {
    this.running ??= this.run().finally(() => (this.running = undefined))
    return this.running
  }

  private async run() {
    for (let save = this.next(); save; save = this.next()) {
      try {
        this.lastVersion = await this.send(save, this.lastVersion)
      } catch (error) {
        this.fail(error)
        return
      }
      this.current.set(undefined)
      this.problem.set(undefined)
      this.failures = 0
    }
  }

  /** The save that failed before, or a new one. */
  private next(): Save | undefined {
    const index = this.nextIndex()
    if (!this.current() && index >= 0) {
      const answer = this.answers()[index]
      this.taken.update((all) =>
        all.map((each, position) => (position === index ? answer : each)),
      )
      this.current.set({ answer, saveId: crypto.randomUUID() })
    }
    return this.current()
  }

  private nextIndex(): number {
    const taken = this.taken()
    return this.answers().findIndex(
      (answer, index) => !isSame(answer, taken[index]),
    )
  }

  private fail(error: unknown) {
    const status = error instanceof HttpErrorResponse ? error.status : 0
    if (isConflict(error)) this.problem.set('conflict')
    // The other 409 is about the active company. It can be this one again at the next try.
    else if (status >= 400 && status < 500 && status !== 409) {
      this.problem.set('refused')
    } else {
      this.problem.set('failed')
      this.schedule(
        RETRY_DELAYS[Math.min(this.failures, RETRY_DELAYS.length - 1)],
      )
      this.failures++
    }
  }
}

function isSame(a: AnswerDraft, b: AnswerDraft): boolean {
  return (
    a.value === b.value &&
    isSameList(a.picks, b.picks) &&
    a.note === b.note &&
    isSameList(a.photoIds, b.photoIds)
  )
}

function isSameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((each, index) => each === b[index])
}
