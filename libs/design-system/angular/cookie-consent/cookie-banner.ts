import { DOCUMENT } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnNotification } from '@hieno/angular/notification'
import { HnCookieConsent } from './cookie-consent'
import { HN_COOKIE_CONSENT_TEXTS } from './cookie-consent-texts'
import { HnCookieGroups } from './cookie-groups'

let nextId = 0

function introduction() {
  const consent = inject(HnCookieConsent)
  const texts = inject(HN_COOKIE_CONSENT_TEXTS)
  return computed(() => {
    const site = consent.site()
    const optional = consent.groups().filter(({ required }) => !required)
    const providers = consent
      .groups()
      .flatMap(({ items }) => items.map(({ provider }) => provider))
      .filter((provider) => provider !== site)
    return texts().introduction(
      site,
      optional.map(({ label }) => label),
      [...new Set(providers)],
    )
  })
}

/**
 * Asks people which cookies they accept, at the bottom of the page. Put it at the start of the
 * page, so that people who use the keyboard find it first. Content inside it comes after the
 * built-in text, such as a link to the privacy statement.
 *
 * @import import { HnCookieBanner } from '@hieno/angular/cookie-consent'
 */
@Component({
  selector: 'hn-cookie-banner',
  imports: [HnButton, HnCookieGroups],
  template: `
    @if (consent.isBannerOpen()) {
      <div
        #panel
        class="hn-cookie-banner-panel"
        role="region"
        [attr.aria-labelledby]="id"
      >
        <div class="hn-cookie-banner-content">
          <h2 #heading class="hn-cookie-banner-heading" tabindex="-1" [id]="id">
            {{ texts().heading(consent.site()) }}
          </h2>
          <div class="hn-cookie-text">
            <p>{{ introduction() }}</p>
            <ng-content />
          </div>
          <button
            class="hn-cookie-banner-trigger"
            type="button"
            [attr.aria-controls]="id + '-groups'"
            [attr.aria-expanded]="isChoosing()"
            (click)="isChoosing.set(!isChoosing())"
          >
            {{ texts().choose }}
          </button>
          <div [id]="id + '-groups'">
            @if (isChoosing()) {
              <hn-cookie-groups [headingLevel]="3" [(selection)]="selection" />
            }
          </div>
          <!-- The law wants accepting and refusing to look the same. See ADR 0010. -->
          <div class="hn-cookie-actions">
            <button
              hnButton
              type="button"
              (click)="consent.acceptAll(); close()"
            >
              {{ texts().acceptAll }}
            </button>
            <button
              hnButton
              type="button"
              (click)="consent.rejectOptional(); close()"
            >
              {{ texts().rejectOptional }}
            </button>
            @if (isChoosing()) {
              <button
                hnButton
                type="button"
                variant="secondary"
                (click)="consent.save(selection()); close()"
              >
                {{ texts().acceptSelected }}
              </button>
            }
          </div>
        </div>
      </div>
    }
    <span #status class="hn-visually-hidden" role="status" tabindex="-1">{{
      hasSaved() && !consent.isBannerOpen() ? texts().saved : ''
    }}</span>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/cookie-consent.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-cookie-banner' },
})
export class HnCookieBanner {
  private readonly document = inject(DOCUMENT)
  protected readonly consent = inject(HnCookieConsent)
  protected readonly texts = inject(HN_COOKIE_CONSENT_TEXTS)
  protected readonly introduction = introduction()
  protected readonly id = `hn-cookie-banner-${nextId++}`

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel')
  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading')
  private readonly status =
    viewChild.required<ElementRef<HTMLElement>>('status')
  private readonly injector = inject(Injector)
  private opener: HTMLElement | null = null

  protected readonly hasSaved = signal(false)
  protected readonly isChoosing = linkedSignal({
    source: this.consent.isBannerOpen,
    computation: () => false,
  })
  protected readonly selection = linkedSignal({
    source: () => [
      this.consent.isBannerOpen(),
      this.consent.accepted(),
      this.consent.record(),
    ],
    computation: () => this.consent.accepted(),
  })

  constructor() {
    // People who press a link to the banner should land in it. Others are not interrupted.
    afterRenderEffect(() => {
      const heading = this.heading()?.nativeElement
      if (!heading || !this.consent.wantsBanner()) return
      this.opener = this.document.activeElement as HTMLElement | null
      heading.focus()
    })

    // The banner does not hide the end of the page, or an element that gets focus.
    afterRenderEffect((onCleanup) => {
      const panel = this.panel()?.nativeElement
      if (!panel) return

      const { style } = this.document.documentElement
      const observer = new ResizeObserver(() => {
        const height = `${panel.offsetHeight}px`
        style.paddingBlockEnd = height
        style.scrollPaddingBlockEnd = height
      })
      observer.observe(panel)
      onCleanup(() => {
        observer.disconnect()
        style.paddingBlockEnd = ''
        style.scrollPaddingBlockEnd = ''
      })
    })
  }

  protected close() {
    this.hasSaved.set(true)
    const { opener } = this
    this.opener = null
    // The button in the banner is gone then, and the opener can be too.
    afterNextRender(
      () => {
        const target = opener?.isConnected
          ? opener
          : this.status().nativeElement
        target.focus({ preventScroll: true })
      },
      { injector: this.injector },
    )
  }
}

/**
 * Lets people read and change their choices on a page of their own. The banner stays away
 * while it is on the page.
 *
 * @import import { HnCookieSettings } from '@hieno/angular/cookie-consent'
 */
@Component({
  selector: 'hn-cookie-settings',
  imports: [HnButton, HnCookieGroups, HnNotification],
  template: `
    <div class="hn-cookie-text">
      <p>{{ introduction() }}</p>
      <ng-content />
      <p>{{ status() }}</p>
    </div>
    <hn-cookie-groups
      [headingLevel]="headingLevel()"
      [(selection)]="selection"
    />
    <div class="hn-cookie-actions">
      <button
        hnButton
        type="button"
        (click)="consent.save(selection(), 'settings'); hasSaved.set(true)"
      >
        {{ texts().acceptSelected }}
      </button>
      <button
        hnButton
        type="button"
        variant="secondary"
        (click)="consent.acceptAll('settings'); hasSaved.set(true)"
      >
        {{ texts().acceptAll }}
      </button>
      <button
        hnButton
        type="button"
        variant="secondary"
        (click)="consent.rejectOptional('settings'); hasSaved.set(true)"
      >
        {{ texts().rejectOptional }}
      </button>
    </div>
    <hn-notification
      autoClose
      dismissible
      position="top-end"
      variant="success"
      [label]="texts().saved"
      [(open)]="hasSaved"
    />
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/cookie-consent.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-cookie-settings' },
})
export class HnCookieSettings {
  protected readonly consent = inject(HnCookieConsent)
  protected readonly texts = inject(HN_COOKIE_CONSENT_TEXTS)
  protected readonly introduction = introduction()

  /** The level of the headings above the items of a group. */
  readonly headingLevel = input(2, {
    transform: (level: unknown) => numberAttribute(level, 2),
  })

  protected readonly hasSaved = signal(false)
  // Also after a choice of the same groups, because people changed the checkboxes before it.
  protected readonly selection = linkedSignal({
    source: () => [this.consent.accepted(), this.consent.record()],
    computation: () => this.consent.accepted(),
  })
  protected readonly status = computed(() => {
    // The server does not know it.
    if (!this.consent.isReady()) return ''
    const record = this.consent.record()
    return record
      ? this.texts().chosen(new Date(record.time))
      : this.texts().notChosen
  })

  constructor() {
    this.consent.registerSettings(
      inject<ElementRef<HTMLElement>>(ElementRef).nativeElement,
      inject(DestroyRef),
    )
  }
}
