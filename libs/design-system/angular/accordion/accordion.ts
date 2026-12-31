import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core'
import { HN_ACCORDION_TEXTS, type HnAccordionTexts } from './accordion-texts'

/** The size of the heading of an accordion. */
export type HnAccordionSize = 'small' | 'medium' | 'large'

/** The level of a heading on the page. */
export type HnAccordionHeadingLevel = 2 | 3 | 4 | 5 | 6

let nextId = 0

/**
 * A heading that shows and hides the content below it.
 *
 * @import import { HnAccordion } from '@hieno/angular/accordion'
 */
@Component({
  selector: 'hn-accordion',
  // Brain is not used here, because its accordion also stops Enter and Space on the links
  // and buttons inside the content.
  template: `
    <div
      class="hn-accordion-heading"
      role="heading"
      [attr.aria-level]="headingLevel()"
    >
      <button
        #trigger
        class="hn-accordion-trigger"
        type="button"
        [id]="id + '-trigger'"
        [attr.aria-controls]="id"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        {{ heading() }}
      </button>
    </div>
    <div
      class="hn-accordion-content"
      [id]="id"
      [attr.aria-labelledby]="open() ? id + '-trigger' : null"
      [attr.role]="open() ? 'region' : null"
      [attr.hidden]="open() ? null : 'until-found'"
      (beforematch)="open.set(true)"
    >
      <div class="hn-accordion-body">
        <ng-content />
        @if (closeButton()) {
          <button
            class="hn-accordion-close"
            type="button"
            [attr.aria-label]="
              allTexts().closeName(heading(), allTexts().close)
            "
            (click)="close()"
          >
            {{ allTexts().close }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/accordion.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-accordion',
    '[attr.data-size]': 'size()',
    '[attr.data-card]': 'card() ? "" : null',
    '[attr.data-border]': 'border() ? "" : null',
  },
})
export class HnAccordion {
  private readonly sharedTexts = inject(HN_ACCORDION_TEXTS)
  private readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger')
  protected readonly id = `hn-accordion-${nextId++}`

  /** The text of the heading. */
  readonly heading = input.required<string>()

  /** The level of the heading, so that it fits the other headings of the page. */
  readonly headingLevel = input<HnAccordionHeadingLevel, unknown>(2, {
    transform: (level) => numberAttribute(level, 2) as HnAccordionHeadingLevel,
  })

  /** Whether people see the content. Use `[(open)]` to follow it. */
  readonly open = model(false)

  /** The size of the heading. */
  readonly size = input<HnAccordionSize>('medium')

  /** Whether the accordion has a background and space around it, as a card. */
  readonly card = input(false, { transform: booleanAttribute })

  /** Whether a card has a visible edge. */
  readonly border = input(false, { transform: booleanAttribute })

  /** Whether there is a second button to close it, at the end of the content. */
  readonly closeButton = input(true, { transform: booleanAttribute })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnAccordionTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  protected close() {
    // First, because the browser takes focus away from a button that it hides.
    this.trigger().nativeElement.focus()
    this.open.set(false)
  }
}
