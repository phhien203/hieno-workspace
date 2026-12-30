import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  inject,
  input,
  signal,
} from '@angular/core'
import { hnTextContext } from '@hieno/angular/shared'
import { BrnPopover, BrnPopoverContent } from '@spartan-ng/brain/popover'

/** How long the pointer rests on the link before the card opens, in milliseconds. */
const OPEN_DELAY = 500

/** How long people have to move the pointer to the card, in milliseconds. */
const CLOSE_DELAY = 300

let nextId = 0

/**
 * A preview of a link, for people who use a mouse or a keyboard. The link has
 * `[hnHoverCardFor]`. Everything in the card is also behind the link.
 *
 * @import import { HnHoverCard, HnHoverCardFor } from '@hieno/angular/hover-card'
 */
@Component({
  selector: 'hn-hover-card',
  imports: [BrnPopover, BrnPopoverContent],
  template: `
    <div
      brnPopover
      align="start"
      sideOffset="8"
      [attachTo]="origin()"
      [autoFocus]="false"
      [restoreFocus]="false"
      [role]="null"
      [state]="open() ? 'open' : 'closed'"
      (stateChanged)="open.set($event === 'open')"
    >
      <div
        *brnPopoverContent
        class="hn-hover-card"
        [attr.dir]="context.direction()"
        [attr.lang]="context.language()"
        [id]="id"
        (pointerenter)="show()"
        (pointerleave)="hide()"
      >
        <ng-content />
      </div>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/hover-card.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-hover-card-host' },
})
export class HnHoverCard {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  /** @internal */
  readonly id = `hn-hover-card-${nextId++}`
  /** @internal The link that the card is about. */
  readonly origin = signal<HTMLElement | null>(null)
  /** @internal */
  readonly open = signal(false)

  protected readonly context = hnTextContext(() => this.origin() ?? this.host)
  private timer?: ReturnType<typeof setTimeout>

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer))
  }

  /** @internal */
  show(origin = this.origin()) {
    clearTimeout(this.timer)
    if (this.open() && origin === this.origin()) return

    this.timer = setTimeout(() => {
      this.origin.set(origin)
      this.open.set(true)
    }, OPEN_DELAY)
  }

  /** @internal */
  hide() {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.open.set(false), CLOSE_DELAY)
  }
}

/** The link that an `hn-hover-card` is about. */
@Directive({
  selector: 'a[hnHoverCardFor]',
  host: {
    '[attr.aria-describedby]': 'isOpen() ? card().id : null',
    '(blur)': 'card().hide()',
    '(focus)': 'card().show(link)',
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'card().hide()',
  },
})
export class HnHoverCardFor {
  protected readonly link =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  /** The card, from a template variable such as `#card`. */
  readonly card = input.required<HnHoverCard>({ alias: 'hnHoverCardFor' })

  protected isOpen() {
    return this.card().open() && this.card().origin() === this.link
  }

  // A touch opens the link.
  protected onPointerEnter({ pointerType }: PointerEvent) {
    if (pointerType !== 'touch') this.card().show(this.link)
  }
}
