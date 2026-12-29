import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'
import { BrnButton } from '@spartan-ng/brain/button'

/** The level of emphasis of a button. */
export type HnButtonVariant = 'primary'

/** A native button with the Hieno appearance. */
@Component({
  selector: 'button[hnButton]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/button.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: BrnButton, inputs: ['disabled'] }],
  host: {
    class: 'hn-button',
    '[attr.data-variant]': 'variant()',
  },
})
export class HnButton {
  /** The level of emphasis. */
  readonly variant = input<HnButtonVariant>('primary')
}
