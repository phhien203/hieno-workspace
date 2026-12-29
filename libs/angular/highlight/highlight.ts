import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** The width and text size of a highlight. */
export type HnHighlightSize = 'small' | 'medium' | 'large'

/**
 * Draws attention to a short text or a quote. Use it on a `<figure>`.
 *
 * @import import { HnHighlight, HnHighlightReference, HnHighlightText } from '@hieno/angular/highlight'
 */
@Component({
  selector: '[hnHighlight]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/highlight.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-highlight', '[attr.data-size]': 'size()' },
})
export class HnHighlight {
  /** The width and text size. */
  readonly size = input<HnHighlightSize>('medium')
}

/** The text of a highlight. A `<blockquote>` gets quotation marks, and a `<p>` does not. */
@Directive({
  selector: '[hnHighlightText]',
  host: { class: 'hn-highlight-text' },
})
export class HnHighlightText {}

/** Who said it, or where the text is from. Use it on a `<figcaption>`. */
@Directive({
  selector: '[hnHighlightReference]',
  host: { class: 'hn-highlight-reference' },
})
export class HnHighlightReference {}
