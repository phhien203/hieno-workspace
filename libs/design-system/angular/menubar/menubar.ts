import { Directionality } from '@angular/cdk/bidi'
import { CdkMenuBar, CdkMenuItem } from '@angular/cdk/menu'
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
} from '@angular/core'
import {
  HN_SURROUNDING_DIRECTION,
  hnKeepDisabled,
} from '@hieno/angular/dropdown-menu'

/**
 * A row of menus that is always visible, for an app that works like a desktop program. Give
 * it an `aria-label`.
 *
 * @import import { HnMenubar, HnMenubarItem } from '@hieno/angular/menubar'
 */
@Component({
  selector: '[hnMenubar]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/menubar.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [CdkMenuBar],
  providers: [HN_SURROUNDING_DIRECTION],
  host: { class: 'hn-menubar', '(focusin)': 'readDirection()' },
})
export class HnMenubar {
  private readonly bar = inject(CdkMenuBar)
  private readonly direction = inject(Directionality)

  // The CDK reads the direction only once, but it can change with the language.
  protected readDirection() {
    this.bar['keyManager'].withHorizontalOrientation(this.direction.value)
  }
}

/** A button in the row. Give it a menu with `[hnMenuFor]`. */
@Directive({
  selector: 'button[hnMenubarItem]',
  hostDirectives: [
    { directive: CdkMenuItem, inputs: ['cdkMenuItemDisabled: disabled'] },
  ],
  host: {
    class: 'hn-menubar-item',
    '[attr.disabled]': 'null',
    '(focus)': 'bar.setActiveMenuItem(item)',
  },
})
export class HnMenubarItem {
  // Otherwise the arrow keys start at the first button when an app moves focus to another.
  protected readonly bar = inject(CdkMenuBar)
  protected readonly item = inject(CdkMenuItem)

  /** Whether people cannot open the menu. They can still find the button. */
  readonly disabled = input(false, { transform: booleanAttribute })

  constructor() {
    hnKeepDisabled(this.disabled)
  }
}
