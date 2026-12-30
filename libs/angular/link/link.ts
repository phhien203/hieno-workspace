import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'
import { HnLinkBase, HnLinkHint } from './link-base'

/** The size of the text of a link. */
export type HnLinkSize = 'small' | 'medium' | 'large'

/**
 * A native link with the Hieno appearance. Use `hnButton` for a link that looks like a button.
 *
 * Add `hnIconStart` or `hnIconEnd` to an element inside it to place that element before or
 * after the text as a decorative icon.
 *
 * @import import { HnLink } from '@hieno/angular/link'
 */
@Component({
  selector: 'a[hnLink]',
  imports: [HnLinkHint],
  template: `<span class="hn-link-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]" /></span
    ><ng-content />{{ newTabText() ? ' (' + newTabText() + ')' : ''
    }}<hn-link-hint [texts]="[externalText()]" /><span
      class="hn-link-icon"
      aria-hidden="true"
      ><ng-content select="[hnIconEnd]"
    /></span>`,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/link.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-link',
    '[attr.data-size]': 'size()',
    '[attr.data-visited]': 'visited() ? "" : null',
  },
})
export class HnLink extends HnLinkBase {
  /** The size. Without it, the link is as large as the text around it. */
  readonly size = input<HnLinkSize>()

  /** Whether the link has another colour after people followed it. */
  readonly visited = input(true, { transform: booleanAttribute })
}
