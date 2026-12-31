import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  output,
} from '@angular/core'
import { AbstractControl } from '@angular/forms'
import type { FieldState } from '@angular/forms/signals'
import { HnButton } from '@hieno/angular/button'
import { HnProgress } from '@hieno/angular/progress'
import {
  HN_QUESTIONNAIRE_TEXTS,
  type HnQuestionnaireTexts,
} from './questionnaire-texts'

/** A field of Signal Forms, or a control of Reactive Forms. */
export type HnQuestionControl =
  | (() => Pick<FieldState<unknown>, 'invalid' | 'markAsTouched' | 'pending'>)
  | AbstractControl

const CONTROLS =
  'input:not([type=hidden], :disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)'

let nextId = 0

/**
 * Asks questions one after the other. Each `hn-question` inside it holds the form controls of
 * one question. It has a `<form>` of its own, so do not put it in another one.
 *
 * @import import { HnQuestion, HnQuestionnaire } from '@hieno/angular/questionnaire'
 */
@Component({
  selector: 'hn-questionnaire',
  imports: [HnButton, HnProgress],
  template: `
    <form class="hn-questionnaire-form" novalidate (submit)="next($event)">
      <div class="hn-questionnaire-progress">
        <p class="hn-questionnaire-position" [id]="positionId">
          {{ allTexts().position(index() + 1, questions().length) }}
        </p>
        <progress
          hnProgress
          aria-hidden="true"
          [max]="questions().length"
          [value]="index() + 1"
        ></progress>
      </div>
      <ng-content />
      <div class="hn-questionnaire-actions">
        @if (index() > 0) {
          <button
            hnButton
            type="button"
            variant="secondary"
            (click)="goTo(index() - 1)"
          >
            {{ allTexts().back }}
          </button>
        }
        @if (current()?.optional()) {
          <button
            hnButton
            type="button"
            variant="supplementary"
            (click)="skip()"
          >
            {{ allTexts().skip }}
          </button>
        }
        <button hnButton type="submit">
          {{ isLast() ? allTexts().send : allTexts().next }}
        </button>
      </div>
    </form>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/questionnaire.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-questionnaire' },
})
export class HnQuestionnaire {
  private readonly injector = inject(Injector)
  private readonly sharedTexts = inject(HN_QUESTIONNAIRE_TEXTS)

  /** @internal */
  readonly positionId = `hn-questionnaire-position-${nextId++}`

  protected readonly questions = contentChildren<HnQuestion>(
    forwardRef(() => HnQuestion),
    { descendants: true },
  )

  /**
   * The index of the question that people see. The first one is 0. Use `[(selected)]` to follow
   * it.
   */
  readonly selected = model(0)

  /** Emits when people send the last question and every answer is valid. */
  readonly finished = output<void>()

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnQuestionnaireTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  // Questions can go away while people answer.
  protected readonly index = computed(() =>
    Math.max(0, Math.min(this.selected(), this.questions().length - 1)),
  )
  protected readonly isLast = computed(
    () => this.index() === this.questions().length - 1,
  )

  /** @internal */
  readonly current = computed(
    (): HnQuestion | undefined => this.questions()[this.index()],
  )

  protected next(event: Event) {
    event.preventDefault()
    if (this.current()?.check() === false) this.focusError()
    else this.goOn()
  }

  protected skip() {
    this.current()?.skipped.emit()
    this.goOn()
  }

  protected goTo(index: number) {
    this.selected.set(index)
    this.afterRender(() => this.current()?.focus())
  }

  private goOn() {
    if (!this.isLast()) {
      this.goTo(this.index() + 1)
      return
    }

    // The app can open any question, and an answer can make another one invalid.
    const invalid = this.questions().findIndex((question) => !question.check())
    if (invalid < 0) {
      this.finished.emit()
    } else {
      this.selected.set(invalid)
      this.focusError()
    }
  }

  private focusError() {
    this.afterRender(() => this.current()?.focusError())
  }

  // The browser cannot focus a question that is still hidden.
  private afterRender(action: () => void) {
    afterNextRender({ read: action }, { injector: this.injector })
  }
}

/** One question, in an `hn-questionnaire`. */
@Component({
  selector: 'hn-question',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-question',
    role: 'group',
    tabindex: '-1',
    '[attr.aria-labelledby]': 'questionnaire.positionId',
    '[attr.hidden]': 'questionnaire.current() === this ? null : ""',
  },
})
export class HnQuestion {
  protected readonly questionnaire = inject(HnQuestionnaire)
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  /**
   * The part of the form with the answer. People can go on only when it is valid. Without it,
   * every answer is.
   */
  readonly control = input<HnQuestionControl>()

  /** Whether people can skip the question. */
  readonly optional = input(false, { transform: booleanAttribute })

  /** Emits when people skip the question. Remove an answer that they already gave. */
  readonly skipped = output<void>()

  /** @internal Whether the answer is valid, and no check still runs. An error appears. */
  check(): boolean {
    const control = this.control()
    if (!control) return true

    if (control instanceof AbstractControl) {
      if (control.invalid) control.markAllAsTouched()
      return !control.invalid && !control.pending
    }
    const field = control()
    if (field.invalid()) field.markAsTouched()
    return !field.invalid() && !field.pending()
  }

  /** @internal */
  focus() {
    this.element.focus()
  }

  /** @internal Moves focus to the first control with an error. */
  focusError() {
    const invalid = this.element.querySelector('[aria-invalid=true]')
    const control = invalid?.matches(CONTROLS)
      ? invalid
      : (invalid ?? this.element).querySelector(CONTROLS)
    const target = (control as HTMLElement | null) ?? this.element
    target.focus()
  }
}
