import { DOCUMENT } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  inject,
  input,
} from '@angular/core'
import { HnLinkBase, HnLinkHint } from '@hieno/angular/link'
import { HN_FOOTER_TEXTS } from './footer-texts'

/**
 * The end of every page of a site: links, contact details and who made it.
 *
 * @import import { HnFooter, HnFooterBase, HnFooterLink, HnFooterNavigation } from '@hieno/angular/footer'
 */
@Component({
  selector: 'footer[hnFooter]',
  template: '<div class="hn-footer-content"><ng-content /></div>',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/footer.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-footer' },
})
export class HnFooter {}

/** The name of the site. */
@Directive({
  selector: '[hnFooterTitle]',
  host: { class: 'hn-footer-title' },
})
export class HnFooterTitle {}

/** The pages of the site. Put a `<ul>` with links inside it, or groups. */
@Directive({
  selector: 'nav[hnFooterNavigation]',
  host: {
    class: 'hn-footer-navigation',
    '[attr.aria-label]': 'label() ?? texts().navigation',
  },
})
export class HnFooterNavigation {
  protected readonly texts = inject(HN_FOOTER_TEXTS)

  /** The name of the navigation, for screen readers. */
  readonly label = input<string>(undefined, { alias: 'aria-label' })
}

/** Links that belong together: a heading and a `<ul>`. */
@Directive({
  selector: '[hnFooterGroup]',
  host: { class: 'hn-footer-group' },
})
export class HnFooterGroup {}

/** The heading of a group. It can hold a link. */
@Directive({
  selector: '[hnFooterGroupHeading]',
  host: { class: 'hn-footer-group-heading' },
})
export class HnFooterGroupHeading {}

/** A row for contact details and links to social media. */
@Directive({
  selector: '[hnFooterUtilities]',
  host: { class: 'hn-footer-utilities' },
})
export class HnFooterUtilities {}

/** The last row: the logo, the copyright and links such as the accessibility statement. */
@Directive({
  selector: '[hnFooterBase]',
  host: { class: 'hn-footer-base' },
})
export class HnFooterBase {}

/** The logo of the app, or a link around it. */
@Directive({
  selector: '[hnFooterLogo]',
  host: { class: 'hn-footer-logo' },
})
export class HnFooterLogo {}

/** A link in the footer. Add `hnIconStart` to an element inside it for an icon. */
@Component({
  selector: 'a[hnFooterLink]',
  imports: [HnLinkHint],
  template: `<span class="hn-footer-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]" /></span
    ><ng-content /><hn-link-hint [texts]="[newTabText(), externalText()]" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-footer-link' },
})
export class HnFooterLink extends HnLinkBase {}

/** Goes to the start of the page. Without content, it has a built-in text. */
@Component({
  selector: 'button[hnFooterBackToTop]',
  template: '<ng-content>{{ texts().backToTop }}</ng-content>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-footer-back-to-top', '(click)': 'goToTop()' },
})
export class HnFooterBackToTop {
  private readonly document = inject(DOCUMENT)
  protected readonly texts = inject(HN_FOOTER_TEXTS)

  protected goToTop() {
    const { body, defaultView } = this.document
    // The next Tab then goes to the first link of the page.
    body.tabIndex = -1
    body.focus({ preventScroll: true })
    body.removeAttribute('tabindex')
    defaultView?.scrollTo({ top: 0 })
  }
}
