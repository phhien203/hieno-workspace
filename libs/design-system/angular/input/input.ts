import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'

/**
 * A native text input with the Hieno appearance. Place it in an `hn-field`.
 *
 * @import import { HnInput } from '@hieno/angular/input'
 */
@Component({
  selector: 'input[hnInput]',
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
  host: { class: 'hn-input' },
})
export class HnInput {}
