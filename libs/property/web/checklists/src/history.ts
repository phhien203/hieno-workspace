import {
  type Signal,
  type WritableSignal,
  computed,
  signal,
} from '@angular/core'

type Steps<T> = WritableSignal<readonly T[]>

const LIMIT = 100

/** A value that people change, with undo and redo. Never change the value itself. */
export class History<T> {
  private readonly past = signal<readonly T[]>([])
  private readonly present: WritableSignal<T>
  private readonly future = signal<readonly T[]>([])
  private group: string | undefined

  readonly value: Signal<T>
  readonly canUndo = computed(() => this.past().length > 0)
  readonly canRedo = computed(() => this.future().length > 0)

  constructor(first: T) {
    this.present = signal(first)
    this.value = this.present.asReadonly()
  }

  /**
   * @param group Changes in a row with the same group are one step, such as the letters of a word.
   */
  change(next: T, group?: string) {
    if (next === this.present()) return

    if (group === undefined || group !== this.group) {
      const before = this.present()
      this.past.update((all) => [...all, before].slice(-LIMIT))
    }
    this.group = group
    this.present.set(next)
    this.future.set([])
  }

  undo() {
    this.step(this.past, this.future)
  }

  redo() {
    this.step(this.future, this.past)
  }

  /** Starts again with another value. */
  reset(value: T) {
    this.past.set([])
    this.future.set([])
    this.group = undefined
    this.present.set(value)
  }

  /** The next change is a new step, also in the same group. */
  endGroup() {
    this.group = undefined
  }

  private step(from: Steps<T>, to: Steps<T>) {
    const next = from().at(-1)
    if (next === undefined) return

    const before = this.present()
    this.group = undefined
    from.update((all) => all.slice(0, -1))
    to.update((all) => [...all, before])
    this.present.set(next)
  }
}
