import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'

/**
 * A native checkbox with the Hieno appearance. Place it in an `hn-field`, before its
 * label.
 *
 * @import import { HnCheckbox } from '@hieno/angular/checkbox'
 */
@Component({
  selector: 'input[type=checkbox][hnCheckbox]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/checkbox.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: { class: 'hn-checkbox' },
})
export class HnCheckbox {}
