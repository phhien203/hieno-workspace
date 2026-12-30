import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  model,
  signal,
} from '@angular/core'
import { HnLinkBase, HnLinkHint } from '@hieno/angular/link'
import { HnDisclosure } from '@hieno/angular/shared'

let nextId = 0

/**
 * Shows the pages of one part of a site, next to the content. Put a `<ul>` with links and
 * groups inside it. On a small screen, a button opens it.
 *
 * @import import { HnSideNavigation, HnSideNavigationGroup, HnSideNavigationLink } from '@hieno/angular/side-navigation'
 */
@Component({
  selector: 'hn-side-navigation',
  imports: [HnDisclosure],
  template: `
    <div [hnDisclosurePanel]="id" [(hnDisclosure)]="isOpen">
      <button
        class="hn-side-navigation-trigger"
        type="button"
        [attr.aria-controls]="id"
        [attr.aria-expanded]="isOpen()"
        (click)="isOpen.set(!isOpen())"
      >
        {{ label() }}
      </button>
      <nav
        class="hn-side-navigation-content"
        [attr.aria-label]="label()"
        [attr.data-open]="isOpen() ? '' : null"
        [id]="id"
      >
        <ng-content />
      </nav>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/side-navigation.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-side-navigation' },
})
export class HnSideNavigation {
  protected readonly id = `hn-side-navigation-${nextId++}`
  protected readonly isOpen = signal(false)

  /** The name of the navigation, and the text of the button on a small screen. */
  readonly label = input.required<string>()
}

/** A link in a side navigation. The page that is open has `aria-current="page"`. */
@Component({
  selector: 'a[hnSideNavigationLink]',
  imports: [HnLinkHint],
  template: `
    <span class="hn-side-navigation-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]"
    /></span>
    <span
      ><ng-content /><hn-link-hint [texts]="[newTabText(), externalText()]"
    /></span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-side-navigation-link' },
})
export class HnSideNavigationLink extends HnLinkBase {}

/** A part of a side navigation that opens and closes. Put a `<ul>` with links inside it. */
@Component({
  selector: 'hn-side-navigation-group',
  template: `
    <button
      class="hn-side-navigation-link"
      type="button"
      [attr.aria-controls]="id"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      <span class="hn-side-navigation-icon" aria-hidden="true"
        ><ng-content select="[hnIconStart]"
      /></span>
      <span>{{ label() }}</span>
    </button>
    <div [attr.hidden]="open() ? null : ''" [id]="id"><ng-content /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-side-navigation-group' },
})
export class HnSideNavigationGroup {
  protected readonly id = `hn-side-navigation-group-${nextId++}`

  /** The text of the button. */
  readonly label = input.required<string>()

  /** Whether people see the links. Open the group that holds the current page. */
  readonly open = model(false)
}
