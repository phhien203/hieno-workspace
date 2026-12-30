import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  viewChild,
  viewChildren,
} from '@angular/core'
import { HnScrollable } from '@hieno/angular/shared'

/** The size of the tabs. */
export type HnTabsSize = 'small' | 'medium'

let nextId = 0

/**
 * Shows one of several contents, which people choose with a row of tabs. Each `hn-tab` inside
 * it is a tab with its content.
 *
 * @import import { HnTab, HnTabs } from '@hieno/angular/tabs'
 */
@Component({
  selector: 'hn-tabs',
  imports: [HnScrollable],
  // Brain is not used here, because its tabs do not follow the direction of the text around
  // them, and make ids from the keys.
  template: `
    <div class="hn-tabs-bar">
      <div
        #area="hnScrollable"
        class="hn-tabs-scroll"
        hnScrollable
        [hnScrollableTakesFocus]="false"
      >
        <div
          class="hn-tabs-list"
          role="tablist"
          [attr.aria-label]="label()"
          (keydown)="onKeydown($event)"
        >
          @for (tab of tabs(); track tab.id) {
            <button
              #button
              class="hn-tabs-tab"
              type="button"
              role="tab"
              [attr.aria-controls]="tab.id"
              [attr.aria-selected]="tab === current()"
              [disabled]="tab.disabled()"
              [id]="tab.id + '-tab'"
              [tabindex]="tab === current() ? 0 : -1"
              (click)="active.set(tab.key())"
            >
              {{ tab.label() }}
            </button>
          }
        </div>
      </div>
      <!-- Only for a pointer. The keyboard and screen readers go through the tabs. -->
      @if (area.hasMoreBefore()) {
        <button
          class="hn-scroll-button"
          type="button"
          aria-hidden="true"
          data-side="start"
          tabindex="-1"
          (click)="area.scrollPage(-1)"
        ></button>
      }
      @if (area.hasMoreAfter()) {
        <button
          class="hn-scroll-button"
          type="button"
          aria-hidden="true"
          data-side="end"
          tabindex="-1"
          (click)="area.scrollPage(1)"
        ></button>
      }
    </div>
    <ng-content />
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/scroll-button.css';
    `,
    `
      @import '@hieno/styles/tabs.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-tabs',
    '[attr.data-size]': 'size()',
    // The name belongs to the row of tabs.
    '[attr.aria-label]': 'null',
  },
})
export class HnTabs {
  private readonly area = viewChild.required(HnScrollable)
  private readonly buttons =
    viewChildren<ElementRef<HTMLButtonElement>>('button')
  protected readonly tabs = contentChildren<HnTab>(forwardRef(() => HnTab))

  /** The key of the tab that is open. Use `[(active)]` to follow it. */
  readonly active = model<string>()

  /** The size. */
  readonly size = input<HnTabsSize>('medium')

  /** The name of the row of tabs, for screen readers. */
  readonly label = input<string | null>(null, { alias: 'aria-label' })

  /** @internal The first tab, when `active` is not a tab that people can open. */
  readonly current = computed(() => {
    const tabs = this.tabs().filter((tab) => !tab.disabled())
    return tabs.find((tab) => tab.key() === this.active()) ?? tabs[0]
  })

  constructor() {
    afterRenderEffect(() => {
      const current = this.current()
      const button = this.buttons()[this.tabs().findIndex((t) => t === current)]
      if (button) this.area().reveal(button.nativeElement)
    })
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

    const list = event.currentTarget as HTMLElement
    const buttons = this.buttons()
      .map((button) => button.nativeElement)
      .filter((button) => !button.disabled)
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    const forward = getComputedStyle(list).direction === 'rtl' ? -1 : 1
    const next = {
      ArrowRight: index + forward,
      ArrowLeft: index - forward,
      Home: 0,
      End: -1,
    }[event.key]
    if (next === undefined) return

    event.preventDefault()
    const button = buttons.at(next % buttons.length)
    button?.focus()
    button?.click()
  }
}

/** A tab with its content, in an `hn-tabs`. */
@Component({
  selector: 'hn-tab',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-tabs-panel',
    '[id]': 'id',
    // The browser still shows a closed panel to screen readers and the keyboard, but empty.
    '[attr.role]': 'isOpen() ? "tabpanel" : null',
    '[attr.tabindex]': 'isOpen() ? 0 : null',
    '[attr.aria-labelledby]': 'isOpen() ? id + "-tab" : null',
    '[attr.hidden]': 'isOpen() ? null : "until-found"',
    '(beforematch)': 'tabs.active.set(key())',
  },
})
export class HnTab {
  protected readonly tabs = inject(HnTabs)
  /** @internal */
  readonly id = `hn-tab-${nextId++}`

  protected readonly isOpen = computed(() => this.tabs.current() === this)

  /** What `active` holds while this tab is open. */
  readonly key = input.required<string>()

  /** The text of the tab. */
  readonly label = input.required<string>()

  /** Whether people cannot open the tab. */
  readonly disabled = input(false, { transform: booleanAttribute })
}
