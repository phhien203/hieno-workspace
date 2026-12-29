import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'

/**
 * Places its children in two columns, or below each other on a small screen.
 *
 * @import import { HnColumns } from '@hieno/angular/columns'
 */
@Component({
  selector: '[hnColumns]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/columns.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-columns' },
})
export class HnColumns {}
