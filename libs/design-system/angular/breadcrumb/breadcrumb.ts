import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  inject,
  input,
} from '@angular/core'
import { HN_BREADCRUMB_TEXTS } from './breadcrumb-texts'

/**
 * Shows where a page is in the site. Put an `<ol>` with links inside it, and the page itself
 * as the last item, in a `<span aria-current="page">`.
 *
 * @import import { HnBreadcrumb } from '@hieno/angular/breadcrumb'
 */
@Component({
  selector: 'nav[hnBreadcrumb]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/breadcrumb.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-breadcrumb',
    '[attr.aria-label]': 'label() ?? texts().name',
  },
})
export class HnBreadcrumb {
  protected readonly texts = inject(HN_BREADCRUMB_TEXTS)

  /** The name of the navigation, for screen readers. */
  readonly label = input<string>(undefined, { alias: 'aria-label' })
}
