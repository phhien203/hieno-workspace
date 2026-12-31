import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'
import { type HnTextError, HnTypedInput } from '@hieno/angular/input'

/**
 * A native input for a time of day on the 24-hour clock. The form gets it as `HH:mm`, such
 * as `09:30`, without a date or time zone. Place it in an `hn-field`.
 *
 * @import import { HnTimeInput } from '@hieno/angular/time-input'
 */
@Component({
  selector: 'input[hnTimeInput]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: {
    class: 'hn-input',
    type: 'text',
    autocomplete: 'off',
    '[value]': 'text()',
  },
})
export class HnTimeInput extends HnTypedInput {
  protected override error(): HnTextError {
    return { kind: 'time' }
  }

  protected override parse(text: string) {
    // The hour alone, or with minutes after a separator or directly after it.
    const match = /^(\d{1,2})(?:\s*[:.\s]\s*(\d{2})|(\d{2}))?$/.exec(text)
    if (!match) return undefined

    const [, hour, separated, joined] = match
    const minute = separated ?? joined ?? '00'
    return Number(hour) < 24 && Number(minute) < 60
      ? `${hour.padStart(2, '0')}:${minute}`
      : undefined
  }

  protected override format(value: string) {
    return value
  }
}
