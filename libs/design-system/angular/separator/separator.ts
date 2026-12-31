import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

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
  host: {
    class: 'hn-separator',
    '[attr.role]': 'decorative() ? "none" : "separator"',
    // A separator is horizontal when it does not say otherwise.
    '[attr.aria-orientation]':
      '!decorative() && orientation() === "vertical" ? "vertical" : null',
    '[attr.data-orientation]': 'orientation()',
  },
})
export class HnSeparator {
  /** The direction of the line. */
  readonly orientation = input<HnSeparatorOrientation>('horizontal')

  /** Whether the line has no meaning, so that screen readers skip it. */
  readonly decorative = input(true, { transform: booleanAttribute })
}
