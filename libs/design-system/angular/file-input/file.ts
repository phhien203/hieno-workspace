import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core'
import { FormResetEvent, NgControl } from '@angular/forms'
import type { FormValueControl } from '@angular/forms/signals'
import { HnFieldControl } from '@hieno/angular/field'

/** @internal Why a file was not added. */
export interface HnRejectedFile {
  readonly name: string
  readonly reason: 'type' | 'size'
}

/**
 * The native file input inside an `hn-file-input`. The form gets a list of files, also when
 * people can choose only one.
 *
 * @import import { HnFile } from '@hieno/angular/file-input'
 */
@Component({
  selector: 'input[type=file][hnFile]',
  template: '',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: {
    class: 'hn-file',
    // Reactive Forms would otherwise use its own accessor for native inputs, which writes
    // the name of the file to the form.
    ngNoCva: '',
    '(change)': 'add()',
    '(blur)': 'leave()',
  },
})
export class HnFile implements FormValueControl<File[]> {
  /** @internal */
  readonly element =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement

  /** The chosen files. */
  readonly value = model<File[]>([])

  /** The largest size of one file, in bytes. */
  readonly maxSize = input<number>()

  /**
   * Shows only the list of files. Browsers have no read-only file input. With a form, use
   * the rules of the form instead.
   */
  readonly readonly = input(false, { transform: booleanAttribute })

  /** Emits when people leave the input. */
  readonly touch = output<void>()

  /** @internal The files of the last choice that were not added. */
  readonly rejected = signal<readonly HnRejectedFile[]>([])

  /** @internal Reactive Forms gives null after a reset. */
  readonly files = computed<readonly File[]>(() => this.value() ?? [])

  constructor() {
    effect(() => this.updateNativeFiles(this.files()))

    // Signal Forms calls `reset()`, but Reactive Forms does not. The control that Signal
    // Forms provides has no events.
    const control = inject(NgControl, { self: true, optional: true })
    const destroyRef = inject(DestroyRef)
    afterNextRender(() => {
      const events = control?.control?.events?.subscribe((event) => {
        if (event instanceof FormResetEvent) this.reset()
      })
      destroyRef.onDestroy(() => events?.unsubscribe())
    })
  }

  /** Forms use this. The messages about other files do not belong to the new value. */
  reset() {
    this.rejected.set([])
  }

  /** @internal */
  remove(file: File) {
    this.rejected.set([])
    this.value.set(this.files().filter((other) => other !== file))
  }

  protected add() {
    const chosen = Array.from(this.element.files ?? [])
    // People can close the file dialog without choosing.
    if (chosen.length === 0 || this.readonly()) {
      this.updateNativeFiles(untracked(this.files))
      return
    }

    const rejected: HnRejectedFile[] = []
    const accepted = chosen.filter((file) => {
      const reason = this.reasonToReject(file)
      if (reason) rejected.push({ name: file.name, reason })
      return !reason
    })
    const current = this.element.multiple ? untracked(this.files) : []
    const added = accepted.filter(
      (file) => !current.some((other) => isSameFile(file, other)),
    )

    this.rejected.set(rejected)
    if (added.length > 0) this.value.set([...current, ...added])
    this.updateNativeFiles(untracked(this.files))
  }

  protected leave() {
    // The file dialog takes focus from the window, but not from the input.
    if (this.element.ownerDocument.activeElement === this.element) return
    this.touch.emit()
  }

  // The dialog helps people to choose the right type, but they can turn that off, and it
  // does not apply to files that they drop.
  private reasonToReject(file: File): HnRejectedFile['reason'] | undefined {
    if (!isAccepted(file, this.element.accept)) return 'type'
    const limit = this.maxSize()
    return limit !== undefined && file.size > limit ? 'size' : undefined
  }

  /**
   * A choice replaces the files of the native input, but here it adds to them. This keeps
   * both the same, for screen readers, for forms that the browser sends, and so that people
   * can choose a file again after they removed it.
   */
  private updateNativeFiles(files: readonly File[]) {
    if (typeof DataTransfer === 'undefined') return

    const transfer = new DataTransfer()
    for (const file of files) transfer.items.add(file)
    this.element.files = transfer.files
  }
}

function isSameFile(a: File, b: File): boolean {
  return (
    a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
  )
}

/** Follows the native `accept` attribute: extensions, types, and groups such as `image/*`. */
function isAccepted(file: File, accept: string): boolean {
  const rules = accept
    .toLowerCase()
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean)
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()

  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule)
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1))
      return type === rule
    })
  )
}
