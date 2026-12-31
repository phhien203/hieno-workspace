import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'
import { type HnTextError, HnTypedInput } from '@hieno/angular/input'

/**
 * A native input for a phone number. The form gets the number without spaces and other
 * separators, such as `+358401234567`. Place it in an `hn-field`.
 *
 * @import import { HnPhoneInput } from '@hieno/angular/phone-input'
 */
@Component({
  selector: 'input[hnPhoneInput]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input.css';
    `,
    `
      @import '@hieno/styles/phone-input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: {
    class: 'hn-input hn-phone-input',
    '[value]': 'text()',
    type: 'tel',
    autocomplete: 'tel',
    // Phone numbers run from left to right in every language.
    dir: 'ltr',
  },
})
export class HnPhoneInput extends HnTypedInput {
  protected override error(): HnTextError {
    return { kind: 'phone' }
  }

  // People group digits in the way that they remember them.
  protected override readonly isTidied = false

  protected override parse(text: string) {
    if (!/^\+?[\d\s().\-/\u2010-\u2015]+$/.test(text)) return undefined

    const number = text.replace(/[^\d+]/g, '')
    // The longest international number has 15 digits (ITU-T E.164), and the shortest
    // numbers, such as 112, have 3.
    const digits = number.replace(/^(\+|00)/, '').length
    return digits >= 3 && digits <= 15 ? number : undefined
  }

  protected override format(value: string) {
    return value
  }
}
