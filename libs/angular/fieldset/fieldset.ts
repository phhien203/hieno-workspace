import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'
import {
  BrnFieldA11yService,
  BrnFieldControlDescribedBy,
} from '@spartan-ng/brain/field'

/**
 * A native fieldset that holds related fields under one legend.
 *
 * @import import { HnFieldset } from '@hieno/angular/fieldset'
 */
@Component({
  selector: 'fieldset[hnFieldset]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/fieldset.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BrnFieldA11yService],
  hostDirectives: [
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: {
    class: 'hn-fieldset',
    '[attr.data-border]': 'border() ? "" : null',
  },
})
export class HnFieldset {
  /** Whether the fieldset has a visible edge. */
  readonly border = input(false, { transform: booleanAttribute })
}
