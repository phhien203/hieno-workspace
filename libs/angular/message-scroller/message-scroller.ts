import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import {
  BrnMessageScroller,
  BrnMessageScrollerContent,
  BrnMessageScrollerItem,
  BrnMessageScrollerViewport,
  provideBrnMessageScroller,
} from '@spartan-ng/brain/message-scroller'
import {
  HN_MESSAGE_SCROLLER_TEXTS,
  type HnMessageScrollerTexts,
} from './message-scroller-texts'

/** Where a conversation opens: at the first, the last or the last anchored message. */
export type HnMessageScrollerStart = 'start' | 'end' | 'last-anchor'

/**
 * Holds the messages of a conversation. It follows new messages while people are at the end,
 * and stays where they are when they read something earlier.
 *
 * @import import { HnMessageScroller, HnMessageScrollerItem } from '@hieno/angular/message-scroller'
 */
@Component({
  selector: 'hn-message-scroller',
  exportAs: 'hnMessageScroller',
  imports: [BrnMessageScrollerContent, BrnMessageScrollerViewport, HnButton],
  template: `
    <div
      #area
      brnMessageScrollerViewport
      class="hn-message-scroller-viewport"
      [aria-label]="allTexts().name"
      [tabindex]="isScrollable() ? 0 : -1"
    >
      <div brnMessageScrollerContent class="hn-message-scroller-content">
        <ng-content />
      </div>
    </div>
    @if (scroller.scrollable().end) {
      <div class="hn-message-scroller-latest">
        <button
          hnButton
          type="button"
          size="small"
          variant="secondary"
          (click)="goToLatest()"
        >
          <span hnIconStart class="hn-message-scroller-icon"></span>
          {{ allTexts().latest }}
        </button>
      </div>
    }
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/message-scroller.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Not the provider of Brain, because that does not follow messages by default.
  providers: [
    BrnMessageScroller,
    provideBrnMessageScroller(BrnMessageScroller),
  ],
  host: { class: 'hn-message-scroller' },
})
export class HnMessageScroller {
  protected readonly scroller = inject(BrnMessageScroller)
  private readonly sharedTexts = inject(HN_MESSAGE_SCROLLER_TEXTS)
  private readonly area = viewChild.required<ElementRef<HTMLElement>>('area')

  /** Whether it follows new messages while people are at the end. */
  readonly follow = input(true, { transform: booleanAttribute })

  /** Where the conversation opens. */
  readonly startAt = input<HnMessageScrollerStart>('end')

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnMessageScrollerTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  protected readonly isScrollable = computed(() => {
    const { start, end } = this.scroller.scrollable()
    return start || end
  })

  constructor() {
    effect(() =>
      this.scroller.configure({
        autoScroll: this.follow(),
        defaultScrollPosition: this.startAt(),
      }),
    )
    inject(DestroyRef).onDestroy(() => this.scroller.destroy())
  }

  /** Goes to the latest message, and follows new ones again. */
  scrollToEnd() {
    this.scroller.scrollToEnd()
  }

  /** Goes to the message with this id. Returns false when there is no such message. */
  scrollToMessage(id: string): boolean {
    return this.scroller.scrollToMessage(id)
  }

  protected goToLatest() {
    // First, because the button goes away.
    this.area().nativeElement.focus({ preventScroll: true })
    this.scrollToEnd()
  }
}

/**
 * A message or marker, directly inside an `hn-message-scroller`. The value is its id, which
 * keeps people at the same place when earlier messages load.
 */
@Directive({
  selector: '[hnMessageScrollerItem]',
  hostDirectives: [
    {
      directive: BrnMessageScrollerItem,
      inputs: ['messageId: hnMessageScrollerItem', 'scrollAnchor: anchor'],
    },
  ],
  host: { class: 'hn-message-scroller-item' },
})
export class HnMessageScrollerItem {}
