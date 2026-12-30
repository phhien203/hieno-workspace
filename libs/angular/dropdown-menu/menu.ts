import {
  CDK_MENU,
  CdkMenu,
  CdkMenuItem,
  CdkMenuTrigger,
  CdkTargetMenuAim,
} from '@angular/cdk/menu'
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  forwardRef,
  inject,
  input,
  model,
} from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import {
  HN_SURROUNDING_DIRECTION,
  HnMenuOrigin,
  hnKeepDisabled,
} from './menu-context'

let nextId = 0

// A listener for clicks would be too late, because the CDK closes the menu first.
function onTriggered(change: () => void) {
  inject(CdkMenuItem).triggered.pipe(takeUntilDestroyed()).subscribe(change)
}

/**
 * Opens a menu from a button, an item of another menu or an item of a menubar. Give it the
 * `<ng-template>` that holds the `hnMenu`.
 *
 * @import import { HnMenu, HnMenuFor, HnMenuItem } from '@hieno/angular/dropdown-menu'
 */
@Directive({
  selector: 'button[hnMenuFor]',
  hostDirectives: [
    { directive: CdkMenuTrigger, inputs: ['cdkMenuTriggerFor: hnMenuFor'] },
  ],
  providers: [
    HN_SURROUNDING_DIRECTION,
    { provide: HnMenuOrigin, useExisting: forwardRef(() => HnMenuFor) },
  ],
})
export class HnMenuFor implements HnMenuOrigin {
  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  constructor() {
    const trigger = inject(CdkMenuTrigger)
    const parent = inject(CDK_MENU, { optional: true })
    // The pointer has already opened a submenu when people press its item. The CDK would
    // close it again.
    if (parent?.orientation === 'vertical') {
      trigger.toggle = () => trigger.open()
    }
  }

  /** @internal */
  menuName() {
    const { ariaLabel, textContent } = this.element
    return ariaLabel ?? textContent?.trim() ?? null
  }
}

/** A list of things that people can do. It is in an `<ng-template>`. */
@Component({
  selector: '[hnMenu]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/menu.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [CdkMenu, CdkTargetMenuAim],
  providers: [HN_SURROUNDING_DIRECTION],
  host: {
    class: 'hn-menu',
    '[attr.aria-label]': 'label() ?? origin?.menuName()',
    '[attr.lang]': 'language()',
  },
})
export class HnMenu {
  protected readonly origin = inject(HnMenuOrigin, { optional: true })

  /** The name, for screen readers. Without it, the menu has the name of its button. */
  readonly label = input<string>(undefined, { alias: 'aria-label' })

  protected language() {
    const element = this.origin?.element.closest('[lang]')
    return element?.getAttribute('lang') ?? null
  }
}

/**
 * Something that people can do, as a button or a link. Add `hnIconStart` to an element inside
 * it to show that element as a decorative icon.
 */
@Component({
  selector: 'button[hnMenuItem], a[hnMenuItem]',
  template: `<span class="hn-menu-item-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]" /></span
    ><ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    { directive: CdkMenuItem, inputs: ['cdkMenuItemDisabled: disabled'] },
  ],
  providers: [HN_SURROUNDING_DIRECTION],
  host: { class: 'hn-menu-item', '[attr.disabled]': 'null' },
})
export class HnMenuItem {
  /** Whether people cannot choose it. They can still find it. */
  readonly disabled = input(false, { transform: booleanAttribute })

  constructor() {
    hnKeepDisabled(this.disabled)
  }
}

/** An item that people turn on and off. */
@Directive({
  selector: 'button[hnMenuItemCheckbox]',
  hostDirectives: [
    { directive: CdkMenuItem, inputs: ['cdkMenuItemDisabled: disabled'] },
  ],
  providers: [HN_SURROUNDING_DIRECTION],
  host: {
    class: 'hn-menu-item',
    role: 'menuitemcheckbox',
    '[attr.aria-checked]': 'checked()',
    '[attr.disabled]': 'null',
  },
})
export class HnMenuItemCheckbox {
  /** Whether it is on. Use `[(checked)]` to follow it. */
  readonly checked = model(false)

  /** Whether people cannot change it. They can still find it. */
  readonly disabled = input(false, { transform: booleanAttribute })

  constructor() {
    hnKeepDisabled(this.disabled)
    onTriggered(() => this.checked.set(!this.checked()))
  }
}

/** Items that belong together under a label. */
@Component({
  selector: '[hnMenuGroup]',
  template: `<div class="hn-menu-group-label" [id]="id">{{ label() }}</div>
    <ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-menu-group',
    role: 'group',
    '[attr.aria-labelledby]': 'id',
  },
})
export class HnMenuGroup {
  protected readonly id = `hn-menu-group-${nextId++}`

  /** What the items have in common. */
  readonly label = input.required<string>()
}

/** Items of which one is always chosen. The label is what people choose, such as "Sort by". */
@Component({
  selector: '[hnMenuRadioGroup]',
  template: `<div class="hn-menu-group-label" [id]="id">{{ label() }}</div>
    <ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HnMenuRadioGroup extends HnMenuGroup {
  /** The value of the chosen item. Use `[(value)]` to follow it. */
  readonly value = model.required<string>()
}

/** One of the items in an `hnMenuRadioGroup`. */
@Directive({
  selector: 'button[hnMenuItemRadio]',
  hostDirectives: [
    { directive: CdkMenuItem, inputs: ['cdkMenuItemDisabled: disabled'] },
  ],
  providers: [HN_SURROUNDING_DIRECTION],
  host: {
    class: 'hn-menu-item',
    role: 'menuitemradio',
    '[attr.aria-checked]': 'group.value() === value()',
    '[attr.disabled]': 'null',
  },
})
export class HnMenuItemRadio {
  protected readonly group = inject(HnMenuRadioGroup)

  /** What the `value` of the group holds while this item is chosen. */
  readonly value = input.required<string>({ alias: 'hnMenuItemRadio' })

  /** Whether people cannot choose it. They can still find it. */
  readonly disabled = input(false, { transform: booleanAttribute })

  constructor() {
    hnKeepDisabled(this.disabled)
    onTriggered(() => this.group.value.set(this.value()))
  }
}
