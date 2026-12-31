import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** What happens to an image or video with another ratio. */
export type HnAspectRatioFit = 'cover' | 'contain'

/**
 * Keeps the ratio between the width and the height of the image, video or other element
 * inside it. The space is there before the content has loaded, so the page does not jump.
 *
 * @import import { HnAspectRatio } from '@hieno/angular/aspect-ratio'
 */
@Component({
  selector: '[hnAspectRatio]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/aspect-ratio.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-aspect-ratio',
    '[attr.data-fit]': 'fit()',
    '[style.--hn-aspect-ratio]': 'ratio()',
  },
})
export class HnAspectRatio {
  /** The width divided by the height, as a number or as in CSS, such as `4 / 3`. */
  readonly ratio = input('16 / 9', {
    alias: 'hnAspectRatio',
    // The attribute without a value is an empty string.
    transform: (ratio: number | string) => String(ratio) || '16 / 9',
  })

  /** Whether an image or video fills the area and loses its edges, or fits inside it. */
  readonly fit = input<HnAspectRatioFit>('cover')
}
