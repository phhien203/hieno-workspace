import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'
import { type HnTextError, HnTypedInput } from '@hieno/angular/input'
import { readDate, writeDate } from './date'
import { injectDateSettings } from './date-settings'

/**
 * A native input for a date. People see it in the format of the app, such as `31.12.2026`,
 * and the form gets `2026-12-31`, without a time or time zone. Place it in an `hn-field`,
 * and in an `hn-date-picker` to add a calendar.
 *
 * @import import { HnDateInput } from '@hieno/angular/date-input'
 */
@Component({
  selector: 'input[hnDateInput]',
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
export class HnDateInput extends HnTypedInput {
  private readonly settings = injectDateSettings()

  protected override error(): HnTextError {
    return { kind: 'date', example: this.format('2026-12-31') }
  }

  protected override parse(text: string) {
    return readDate(text, this.settings().format)
  }

  protected override format(value: string) {
    return writeDate(value, this.settings().format)
  }
}
