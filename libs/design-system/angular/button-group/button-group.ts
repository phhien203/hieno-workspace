import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** The direction of a button group. */
export type HnButtonGroupOrientation = 'horizontal' | 'vertical'

/**
 * Joins buttons that belong together. Give it an `aria-label` that says what they are for.
 *
 * @import import { HnButtonGroup } from '@hieno/angular/button-group'
 */
@Component({
  selector: '[hnButtonGroup]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/button-group.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-button-group',
    role: 'group',
    '[attr.data-orientation]': 'orientation()',
  },
})
export class HnButtonGroup {
  /** Whether the buttons are next to each other or below each other. */
  readonly orientation = input<HnButtonGroupOrientation>('horizontal')
}
