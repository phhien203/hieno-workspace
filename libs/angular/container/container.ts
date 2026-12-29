import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'

/**
 * Gives content the width and margins of a page, on the element of your choice.
 *
 * @import import { HnContainer } from '@hieno/angular/container'
 */
@Component({
  selector: '[hnContainer]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/container.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-container' },
})
export class HnContainer {}
