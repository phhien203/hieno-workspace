import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Renderer2,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
} from '@angular/core'
import type { FormValueControl } from '@angular/forms/signals'
import { HnFieldControl } from '@hieno/angular/field'
import { hnToAsciiDigits } from '@hieno/angular/input'

/**
 * A native input for a code that people get in a message or an app, with a box for each
 * character. Place it in an `hn-field`.
 *
 * @import import { HnInputOtp } from '@hieno/angular/input-otp'
 */
@Component({
  selector: 'input[hnInputOtp]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input-otp.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  // A code has the same direction in every language.
  host: {
    class: 'hn-input-otp',
    type: 'text',
    autocapitalize: 'off',
    autocomplete: 'one-time-code',
    dir: 'ltr',
    spellcheck: 'false',
    // Reactive Forms would otherwise use its own accessor for native inputs, which writes
    // the text itself to the form.
    ngNoCva: '',
    '[attr.inputmode]': 'letters() ? "text" : "numeric"',
    '[style.--hn-input-otp-length]': 'length()',
    '(input)': 'read()',
    '(blur)': 'touch.emit()',
  },
})
export class HnInputOtp implements FormValueControl<string> {
  private readonly input =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement

  /** The code, without spaces. It can be incomplete. */
  readonly value = model('')

  /** How many characters the code has. */
  readonly length = input(6, { transform: numberAttribute })

  /** Whether the code can also have the letters A to Z. */
  readonly letters = input(false, { transform: booleanAttribute })

  /** Emits when people leave the input. */
  readonly touch = output<void>()

  constructor() {
    const renderer = inject(Renderer2)
    // Writing the same text again can move the cursor while people type.
    effect(() => {
      const value = this.value()
      if (this.input.value !== value) {
        renderer.setProperty(this.input, 'value', value)
      }
    })
  }

  protected read() {
    const { input } = this
    const clean = (text: string) =>
      hnToAsciiDigits(text)
        .replace(this.letters() ? /[^a-z0-9]/gi : /\D/g, '')
        .slice(0, this.length())

    // Changing the text moves the cursor to its end, so this happens only when it has to.
    const code = clean(input.value)
    if (input.value !== code) {
      const cursor = clean(
        input.value.slice(0, input.selectionStart ?? undefined),
      ).length
      input.value = code
      input.setSelectionRange(cursor, cursor)
    }
    this.value.set(code)
  }
}
