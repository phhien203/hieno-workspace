import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core'
import { BrnSeparator } from '@spartan-ng/brain/separator'

/** The direction of a separator. */
export type HnSeparatorOrientation = 'horizontal' | 'vertical'

/**
 * A thin line between content. Screen readers skip it, unless `decorative` is false.
 *
 * @import import { HnSeparator } from '@hieno/angular/separator'
 */
@Component({
  selector: '[hnSeparator]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/separator.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    { directive: BrnSeparator, inputs: ['decorative', 'orientation'] },
  ],
  host: { class: 'hn-separator' },
})
export class HnSeparator {}
