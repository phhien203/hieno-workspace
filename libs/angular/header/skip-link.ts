import { DOCUMENT } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  inject,
} from '@angular/core'

/**
 * The first link of a page, which moves focus to the content. People see it only while it has
 * focus. Its `href` is `#` and the id of the content.
 */
@Component({
  selector: 'a[hnSkipLink]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/skip-link.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-skip-link', '(click)': 'skip($event)' },
})
export class HnSkipLink {
  private readonly document = inject(DOCUMENT)

  // With a <base>, the browser would load the front page instead.
  protected skip(event: Event) {
    const { hash } = event.currentTarget as HTMLAnchorElement
    const target = this.document.getElementById(
      decodeURIComponent(hash.slice(1)),
    )
    if (!target) return

    event.preventDefault()
    if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
      target.tabIndex = -1
      target.addEventListener(
        'blur',
        () => target.removeAttribute('tabindex'),
        { once: true },
      )
    }
    target.focus()
    target.scrollIntoView()
  }
}
