import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  input,
  model,
} from '@angular/core'
import { HnDisclosure } from '@hieno/angular/shared'

let nextId = 0

/**
 * Links to the parts of a site or an app, some of them in panels that open. Put a `<ul>`
 * inside it, and give it an `aria-label`.
 *
 * @import import { HnNavigationMenu, HnNavigationMenuLink, HnNavigationMenuPanel, HnNavigationMenuText } from '@hieno/angular/navigation-menu'
 */
@Component({
  selector: 'nav[hnNavigationMenu]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/navigation-menu.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-navigation-menu' },
})
export class HnNavigationMenu {}

/** A link in the row or in a panel. The page that is open has `aria-current="page"`. */
@Directive({
  selector: 'a[hnNavigationMenuLink]',
  host: { class: 'hn-navigation-menu-link' },
})
export class HnNavigationMenuLink {}

/** A short text in a link of a panel, which says more about the page. */
@Directive({
  selector: '[hnNavigationMenuText]',
  host: { class: 'hn-navigation-menu-text' },
})
export class HnNavigationMenuText {}

/** A button in the row that opens a panel. Put a `<ul>` with links inside it. */
@Component({
  selector: 'hn-navigation-menu-panel',
  imports: [HnDisclosure],
  template: `
    <div [hnDisclosurePanel]="id" [(hnDisclosure)]="open">
      <button
        class="hn-navigation-menu-link"
        type="button"
        [attr.aria-controls]="id"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        {{ label() }}
      </button>
      <div
        class="hn-navigation-menu-panel"
        [attr.hidden]="open() ? null : ''"
        [id]="id"
      >
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-navigation-menu-group' },
})
export class HnNavigationMenuPanel {
  protected readonly id = `hn-navigation-menu-panel-${nextId++}`

  /** The text of the button. */
  readonly label = input.required<string>()

  /** Whether people see the panel. Use `[(open)]` to follow and change it. */
  readonly open = model(false)
}
