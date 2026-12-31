import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** What a skeleton stands in for. */
export type HnSkeletonShape = 'text' | 'rectangle' | 'circle'

/**
 * Takes the place of content that is still loading, so that the page does not jump. Give it
 * the size of the content with a class.
 *
 * @import import { HnSkeleton } from '@hieno/angular/skeleton'
 */
@Component({
  selector: 'hn-skeleton',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/skeleton.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-skeleton',
    'aria-hidden': 'true',
    '[attr.data-shape]': 'shape()',
  },
})
export class HnSkeleton {
  /** The shape: a line of text, an image or another area, or an avatar. */
  readonly shape = input<HnSkeletonShape>('text')
}
