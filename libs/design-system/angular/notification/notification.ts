import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core'
import {
  HN_NOTIFICATION_TEXTS,
  type HnNotificationTexts,
} from './notification-texts'

/** The meaning of a notification. */
export type HnNotificationVariant = 'info' | 'success' | 'alert' | 'error'

/** The size of a notification. `large` is only for a notification between other content. */
export type HnNotificationSize = 'small' | 'medium' | 'large'

/** Between other content, or on top of the page at one of its edges. */
export type HnNotificationPosition =
  | 'inline'
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'

// Slower than most people read, with time to notice the notification first.
const SHORTEST_TIME = 4000
const TIME_TO_NOTICE = 1000
const TIME_PER_CHARACTER = 60

let nextId = 0

/**
 * Tells people about something that happened, or that they need to know.
 *
 * @import import { HnNotification } from '@hieno/angular/notification'
 */
@Component({
  selector: 'hn-notification',
  template: `
    @if (timing(); as duration) {
      <span
        class="hn-notification-progress"
        [style.animation-duration.ms]="duration"
      ></span>
    }
    <div class="hn-notification-content" [attr.role]="liveRole()">
      @if (isVisible()) {
        <div
          #heading
          class="hn-notification-label"
          [id]="id"
          [attr.role]="isInline() && label() ? 'heading' : null"
          [attr.aria-level]="isInline() && label() ? headingLevel() : null"
          [attr.tabindex]="autofocus() ? -1 : null"
        >
          <span
            class="hn-notification-icon"
            role="img"
            [attr.aria-label]="allTexts()[variant()]"
          ></span>
          @if (label(); as text) {
            <span class="hn-notification-label-text">{{ text }}</span>
          }
        </div>
        <div #body class="hn-notification-body"><ng-content /></div>
      }
    </div>
    @if (dismissible() && isVisible()) {
      <button
        class="hn-notification-close"
        type="button"
        [attr.aria-label]="allTexts().close"
        (click)="close()"
      ></button>
    }
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/notification.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-notification',
    '[attr.role]': 'isInline() ? "region" : null',
    '[attr.aria-label]': 'isInline() && !label() ? allTexts().name : null',
    '[attr.aria-labelledby]': 'isInline() && label() ? id : null',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-position]': 'position()',
    '[attr.data-open]': 'isVisible() ? "" : null',
    '[attr.hidden]': 'isInline() && !open() ? "" : null',
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'isFocused.set(false)',
  },
})
export class HnNotification {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly sharedTexts = inject(HN_NOTIFICATION_TEXTS)
  private readonly headingRef = viewChild<ElementRef<HTMLElement>>('heading')
  private readonly bodyRef = viewChild<ElementRef<HTMLElement>>('body')
  protected readonly id = `hn-notification-${nextId++}`

  /** The meaning. It changes the colours, the icon and what screen readers say. */
  readonly variant = input<HnNotificationVariant>('info')

  /** A short text that says what happened. A small notification does not show it. */
  readonly label = input<string>()

  /** The level of the label as a heading of the page. */
  readonly headingLevel = input(2, {
    transform: (level: unknown) => numberAttribute(level, 2),
  })

  /** The size. */
  readonly size = input<HnNotificationSize>('medium')

  /** Where the notification is. */
  readonly position = input<HnNotificationPosition>('inline')

  /** Whether people see the notification. Use `[(open)]` to follow it. */
  readonly open = model(true)

  /** Whether people can close it with a button. */
  readonly dismissible = input(false, { transform: booleanAttribute })

  /**
   * Whether it closes itself after a time. It waits while people point at it or have focus
   * in it. Between other content it always stays.
   */
  readonly autoClose = input(false, { transform: booleanAttribute })

  /** The time in milliseconds. By default it depends on the length of the text. */
  readonly autoCloseDuration = input<number>()

  /** Whether the label takes focus when the notification appears. */
  readonly autofocus = input(false, { transform: booleanAttribute })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnNotificationTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  protected readonly isInline = computed(() => this.position() === 'inline')
  protected readonly liveRole = computed(() => {
    if (this.isInline()) return null
    return ['alert', 'error'].includes(this.variant()) ? 'alert' : 'status'
  })

  // Screen readers notice a change only in a live region that is already on the page, so the
  // content comes after it.
  private readonly hasRegion = signal(false)
  protected readonly isVisible = computed(
    () => this.open() && (this.isInline() || this.hasRegion()),
  )

  protected readonly isHovered = signal(false)
  protected readonly isFocused = signal(false)
  /** The time until it closes, while that time runs. */
  protected readonly timing = signal<number | undefined>(undefined)
  private previousFocus?: HTMLElement

  constructor() {
    afterNextRender(() => this.hasRegion.set(true))

    // After rendering, because the time depends on the text.
    afterRenderEffect((onCleanup) => {
      const isRunning =
        this.autoClose() &&
        !this.isInline() &&
        this.isVisible() &&
        !this.isHovered() &&
        !this.isFocused()
      const duration = isRunning
        ? (this.autoCloseDuration() ?? this.readingTime())
        : undefined
      this.timing.set(duration)
      if (duration === undefined) return

      const timer = setTimeout(() => this.open.set(false), duration)
      onCleanup(() => clearTimeout(timer))
    })

    afterRenderEffect(() => {
      if (this.autofocus()) this.headingRef()?.nativeElement.focus()
    })
  }

  protected onFocusIn({ relatedTarget }: FocusEvent) {
    this.isFocused.set(true)
    if (
      relatedTarget instanceof HTMLElement &&
      !this.host.contains(relatedTarget)
    ) {
      this.previousFocus = relatedTarget
    }
  }

  protected close() {
    // First, because focus would go to the start of the page with the button.
    if (this.isFocused()) this.previousFocus?.focus()
    // Not every browser says that focus left with the button.
    this.isFocused.set(false)
    this.open.set(false)
  }

  private readingTime(): number {
    const body = this.bodyRef()?.nativeElement.textContent?.trim() ?? ''
    const { length } = `${this.label() ?? ''}${body}`
    return Math.max(SHORTEST_TIME, TIME_TO_NOTICE + TIME_PER_CHARACTER * length)
  }
}
