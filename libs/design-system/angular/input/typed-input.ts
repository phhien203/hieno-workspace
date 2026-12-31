import {
  Directive,
  ElementRef,
  inject,
  model,
  output,
  untracked,
} from '@angular/core'
import { type FormValueControl, transformedValue } from '@angular/forms/signals'

/** @internal An error, with the details that its built-in text needs. */
export interface HnTextError {
  readonly kind: 'date' | 'time' | 'phone'
  readonly example?: string
}

/**
 * What inputs have in common when the form gets another value than the text that people
 * type, such as a date. It is the form control itself, so the native input keeps its own
 * attributes.
 *
 * An empty text is an empty value. While a text is not understood, the value is empty too,
 * so the form never keeps an old one, and the control has an error.
 *
 * A subclass binds `text()` to the native value.
 *
 * @internal
 */
@Directive({
  host: {
    // Reactive Forms would otherwise use its own accessor for native inputs, which writes
    // the text itself to the form.
    ngNoCva: '',
    '(input)': 'read()',
    '(blur)': 'leave()',
  },
})
export abstract class HnTypedInput implements FormValueControl<string> {
  private readonly input =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement

  /** The value in the form. It is empty without a value, and while there is an error. */
  readonly value = model('')

  /** Emits when people leave the input. */
  readonly touch = output<void>()

  protected readonly text = transformedValue<string, string>(this.value, {
    parse: (text) => {
      if (!text.trim()) return { value: '' }

      const value = this.parse(hnToAsciiDigits(text.trim()))
      return value === undefined
        ? { value: '', error: this.error() }
        : { value }
    },
    format: (value) => (value ? this.format(value) : ''),
  })

  /** The error of a text that is not understood. */
  protected abstract error(): HnTextError

  /** Reads a text that is not empty. The result is `undefined` if it is not understood. */
  protected abstract parse(text: string): string | undefined

  /** Writes a value that is not empty. */
  protected abstract format(value: string): string

  /** Whether the text changes to the usual format when people leave the input. */
  protected readonly isTidied: boolean = true

  /** @internal Replaces the value, as if people had typed it. */
  choose(value: string) {
    this.text.set(value && this.format(value))
  }

  protected read() {
    this.text.set(this.input.value)
  }

  protected leave() {
    const value = untracked(this.value)
    if (value && this.isTidied) this.choose(value)
    this.touch.emit()
  }
}

/** Arabic and Persian keyboards have their own digits. @internal */
export function hnToAsciiDigits(text: string): string {
  return text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
    String(digit.charCodeAt(0) & 0xf),
  )
}
