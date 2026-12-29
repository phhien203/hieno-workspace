import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

/** The size of a tag. */
export type HnTagSize = 'small' | 'large'

/**
 * A keyword or category. On a `<span>` it only informs, on an `<a>` it goes somewhere, and
 * on a `<button>` it does something.
 *
 * Add `hnIconStart` or `hnIconEnd` to an element inside it to place that element before or
 * after the text as a decorative icon.
 *
 * @import import { HnTag } from '@hieno/angular/tag'
 */
@Component({
  selector: '[hnTag]',
  template: `
    <span class="hn-tag-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]"
    /></span>
    <span class="hn-tag-label"><ng-content /></span>
    <span class="hn-tag-icon" aria-hidden="true"
      ><ng-content select="[hnIconEnd]"
    /></span>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/tag.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-tag',
    '[attr.data-size]': 'size()',
    '[attr.data-removable]': 'removable() ? "" : null',
  },
})
export class HnTag {
  /** The size. */
  readonly size = input<HnTagSize>('small')

  /**
   * Shows a cross, on a `<button>` that removes the tag. Give the button an `aria-label` that
   * says so, such as "Remove Music".
   */
  readonly removable = input(false, { transform: booleanAttribute })
}
