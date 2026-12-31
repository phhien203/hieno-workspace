import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core'
import { HnLinkBase, HnLinkHint } from '@hieno/angular/link'
import { HnDisclosure } from '@hieno/angular/shared'
import { HN_HEADER_TEXTS } from './header-texts'

let nextId = 0

/**
 * The top of every page of a site: its logo, its actions and its navigation. On a small
 * screen, a button opens the navigation.
 *
 * @import import { HnHeader, HnHeaderLink, HnHeaderLogo, HnHeaderNavigation } from '@hieno/angular/header'
 */
@Component({
  selector: 'header[hnHeader]',
  imports: [HnDisclosure],
  template: `
    <ng-content select="[hnHeaderUniversalBar]" />
    <div
      class="hn-header-content"
      [hnDisclosurePanel]="navigationId"
      [(hnDisclosure)]="isNavigationOpen"
    >
      <div class="hn-header-bar">
        <ng-content select="[hnHeaderLogo]" />
        <div class="hn-header-actions"><ng-content /></div>
        @if (navigation()) {
          <button
            class="hn-header-action hn-header-trigger"
            type="button"
            [attr.aria-controls]="navigationId"
            [attr.aria-expanded]="isNavigationOpen()"
            (click)="isNavigationOpen.set(!isNavigationOpen())"
          >
            <span class="hn-header-icon" aria-hidden="true"></span>
            {{ texts().menu }}
          </button>
        }
        <ng-content select="[hnHeaderLanguages]" />
      </div>
      <ng-content select="[hnHeaderNavigation]" />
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
      @import '@hieno/styles/header.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-header' },
})
export class HnHeader {
  protected readonly texts = inject(HN_HEADER_TEXTS)
  protected readonly navigation = contentChild<HnHeaderNavigation>(
    forwardRef(() => HnHeaderNavigation),
  )

  /** @internal */
  readonly navigationId = `hn-header-navigation-${nextId++}`
  /** @internal */
  readonly isNavigationOpen = signal(false)
}

/** Links to other sites of the same organisation, above the bar with the logo. */
@Directive({
  selector: '[hnHeaderUniversalBar]',
  host: { class: 'hn-header-universal-bar' },
})
export class HnHeaderUniversalBar {}

/** The link to the front page, with the logo of the app and the name of the site. */
@Directive({
  selector: 'a[hnHeaderLogo]',
  host: { class: 'hn-header-logo' },
})
export class HnHeaderLogo {}

/** A button or link in the bar. Add `hnIconStart` to its icon. */
@Component({
  selector: 'button[hnHeaderAction], a[hnHeaderAction]',
  template: `<span class="hn-header-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]" /></span
    ><ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-header-action' },
})
export class HnHeaderAction {}

/** A button in the bar that opens a panel, such as a search or the account of a person. */
@Component({
  selector: 'hn-header-menu',
  imports: [HnDisclosure],
  template: `
    <div
      class="hn-header-menu-content"
      [hnDisclosurePanel]="id"
      [(hnDisclosure)]="open"
    >
      <button
        class="hn-header-action"
        type="button"
        [attr.aria-controls]="id"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        <span class="hn-header-icon" aria-hidden="true"
          ><ng-content select="[hnIconStart]"
        /></span>
        {{ label() }}
      </button>
      <div class="hn-header-panel" [attr.hidden]="open() ? null : ''" [id]="id">
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-header-menu',
    '[attr.data-wide]': 'wide() ? "" : null',
  },
})
export class HnHeaderMenu {
  protected readonly id = `hn-header-menu-${nextId++}`

  /** The text of the button. */
  readonly label = input.required<string>()

  /** Whether people see the panel. Use `[(open)]` to follow and change it. */
  readonly open = model(false)

  /** Whether the panel is as wide as the header, such as for a search. */
  readonly wide = input(false, { transform: booleanAttribute })
}

/** A link or button in the panel of a menu. The panel closes when people press it. */
@Directive({
  selector: 'a[hnHeaderMenuItem], button[hnHeaderMenuItem]',
  host: { class: 'hn-header-panel-item', 'data-closes': '' },
})
export class HnHeaderMenuItem {}

/** The languages of the site, at the end of the bar. */
@Directive({
  selector: 'ul[hnHeaderLanguages]',
  // Safari does not treat a list without marks as a list.
  host: { class: 'hn-header-languages', role: 'list' },
})
export class HnHeaderLanguages {}

/** A language. Give it a `lang`, and `aria-current="true"` when the page is in it. */
@Directive({
  selector: 'a[hnHeaderLanguage], button[hnHeaderLanguage]',
  host: { class: 'hn-header-language' },
})
export class HnHeaderLanguage {}

/** The most important pages of the site. Put a `<ul>` with links and submenus inside it. */
@Directive({
  selector: 'nav[hnHeaderNavigation]',
  host: {
    class: 'hn-header-navigation',
    '[attr.aria-label]': 'label() ?? texts().navigation',
    '[attr.data-open]': 'header.isNavigationOpen() ? "" : null',
    '[id]': 'header.navigationId',
  },
})
export class HnHeaderNavigation {
  protected readonly header = inject(HnHeader)
  protected readonly texts = inject(HN_HEADER_TEXTS)

  /** The name of the navigation, for screen readers. */
  readonly label = input<string>(undefined, { alias: 'aria-label' })
}

/** A link in the navigation. The page that is open has `aria-current="page"`. */
@Component({
  selector: 'a[hnHeaderLink]',
  imports: [HnLinkHint],
  template: `<ng-content /><hn-link-hint
      [texts]="[newTabText(), externalText()]"
    />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-header-link' },
})
export class HnHeaderLink extends HnLinkBase {}

/** A part of the navigation that opens and closes. Put a `<ul>` with links inside it. */
@Component({
  selector: 'hn-header-submenu',
  imports: [HnDisclosure],
  template: `
    <div
      class="hn-header-submenu-content"
      [hnDisclosurePanel]="id"
      [(hnDisclosure)]="open"
    >
      <button
        class="hn-header-link"
        type="button"
        [attr.aria-controls]="id"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        {{ label() }}
      </button>
      <div
        class="hn-header-submenu-panel"
        [attr.hidden]="open() ? null : ''"
        [id]="id"
      >
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-header-submenu' },
})
export class HnHeaderSubmenu {
  protected readonly id = `hn-header-submenu-${nextId++}`

  /** The text of the button. */
  readonly label = input.required<string>()

  /** Whether people see the links. */
  readonly open = model(false)
}
