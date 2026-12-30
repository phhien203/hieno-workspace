import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  viewChild,
  viewChildren,
} from '@angular/core'
import { HnScrollable } from '@hieno/angular/shared'
import { HN_STEPPER_TEXTS, type HnStepperTexts } from './stepper-texts'

/** How far people are with a step. They cannot open a disabled step. */
export type HnStepState =
  'available' | 'completed' | 'attention' | 'paused' | 'disabled'

/** One step of a process. */
export interface HnStep {
  readonly label: string
  /** `available` by default. */
  readonly state?: HnStepState
}

/** The size of a stepper. A small one shows no labels. */
export type HnStepperSize = 'small' | 'medium'

/**
 * Shows the steps of a form or another process, and lets people go to them. The app shows the
 * content of the step that `selected` says.
 *
 * @import import { HnStepper } from '@hieno/angular/stepper'
 */
@Component({
  selector: 'hn-stepper',
  imports: [HnScrollable],
  template: `
    <div class="hn-stepper-bar">
      <div
        #area="hnScrollable"
        class="hn-stepper-scroll"
        hnScrollable
        [hnScrollableTakesFocus]="false"
      >
        <ol class="hn-stepper-list" [attr.aria-label]="allTexts().name">
          @for (step of allSteps(); track $index) {
            <li #item class="hn-stepper-step" [attr.data-state]="step.state">
              <button
                class="hn-stepper-button"
                type="button"
                [attr.aria-current]="$index === selected() ? 'step' : null"
                [attr.aria-label]="step.name"
                [attr.data-state]="step.state"
                [disabled]="step.state === 'disabled'"
                (click)="open($index)"
              >
                <span
                  class="hn-stepper-circle"
                  [attr.data-number]="$index + 1"
                ></span>
                @if (size() === 'medium') {
                  <span class="hn-stepper-label">{{ step.label }}</span>
                }
              </button>
            </li>
          }
        </ol>
      </div>
      <!-- Only for a pointer. The keyboard and screen readers go through the steps. -->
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
    @if (heading() && steps()[selected()]; as step) {
      <div
        #heading
        class="hn-stepper-heading"
        role="heading"
        tabindex="-1"
        [attr.aria-level]="headingLevel()"
      >
        {{ position(selected()) }}: {{ step.label }}
      </div>
    }
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/scroll-button.css';
    `,
    `
      @import '@hieno/styles/stepper.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-stepper', '[attr.data-size]': 'size()' },
})
export class HnStepper {
  private readonly sharedTexts = inject(HN_STEPPER_TEXTS)
  private readonly area = viewChild.required(HnScrollable)
  private readonly items = viewChildren<ElementRef<HTMLElement>>('item')
  private readonly headingRef = viewChild<ElementRef<HTMLElement>>('heading')
  private previous?: number

  /** The steps, in their order. */
  readonly steps = input.required<readonly HnStep[]>()

  /** The index of the step that is open. The first one is 0. Use `[(selected)]` to follow it. */
  readonly selected = model(0)

  /** The size. */
  readonly size = input<HnStepperSize>('medium')

  /**
   * Whether the name of the open step is below the steps, as a heading. It takes focus when
   * another step opens, so that screen readers say it.
   */
  readonly heading = input(false, { transform: booleanAttribute })

  /** The level of that heading, so that it fits the other headings of the page. */
  readonly headingLevel = input(2, {
    transform: (level: unknown) => numberAttribute(level, 2),
  })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnStepperTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  protected readonly allSteps = computed(() =>
    this.steps().map(({ label, state = 'available' }, index) => {
      const texts = this.allTexts()
      const status =
        state === 'available' || state === 'disabled' ? '' : texts[state]
      return {
        label,
        state,
        name: [label, this.position(index), status].filter(Boolean).join('. '),
      }
    }),
  )

  constructor() {
    afterRenderEffect(() => {
      const selected = this.selected()
      const item = this.items()[selected]
      if (item) this.area().reveal(item.nativeElement)

      const hasChanged =
        this.previous !== undefined && this.previous !== selected
      this.previous = selected
      if (hasChanged) this.headingRef()?.nativeElement.focus()
    })
  }

  protected position(index: number): string {
    return this.allTexts().position(index + 1, this.steps().length)
  }

  protected open(index: number) {
    this.selected.set(index)
  }
}
