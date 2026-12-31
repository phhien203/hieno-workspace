import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'

/**
 * A key that people press on the keyboard.
 *
 * @import import { HnKbd } from '@hieno/angular/kbd'
 */
@Component({
  selector: 'kbd[hnKbd]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/kbd.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-kbd' },
})
export class HnKbd {}
