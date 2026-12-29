import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'

/**
 * A native text area with the Hieno appearance. Place it in an `hn-field`.
 *
 * @import import { HnTextarea } from '@hieno/angular/textarea'
 */
@Component({
  selector: 'textarea[hnTextarea]',
  // The initial text of a native text area is its content.
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input.css';
    `,
    `
      @import '@hieno/styles/textarea.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: { class: 'hn-input hn-textarea' },
})
export class HnTextarea {}
