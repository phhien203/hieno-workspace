import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** Where the card is: inside the image, partly over its edge, or next to it. */
export type HnImageWithCardLayout = 'inside' | 'overlap' | 'split'

/** The side of the card, in the direction of the text. */
export type HnImageWithCardSide = 'start' | 'end'

/**
 * Places an `hnCard` on or next to an `<img>` or `<picture>`. On a small screen the card
 * starts on the lower edge of the image, or is below it with the layout `split`.
 *
 * @import import { HnImageWithCard } from '@hieno/angular/image-with-card'
 */
@Component({
  selector: '[hnImageWithCard]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/image-with-card.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-image-with-card',
    '[attr.data-layout]': 'layout()',
    '[attr.data-side]': 'side()',
  },
})
export class HnImageWithCard {
  /** Where the card is. */
  readonly layout = input<HnImageWithCardLayout>('inside')

  /** The side of the card. */
  readonly side = input<HnImageWithCardSide>('start')
}
