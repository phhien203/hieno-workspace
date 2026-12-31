import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  type Signal,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  forwardRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core'
import {
  AbstractControl,
  FormGroupDirective,
  type NgControl,
  NgForm,
} from '@angular/forms'
import type { FieldState } from '@angular/forms/signals'
import {
  HnErrorSource,
  HnTouchedOrSubmitted,
  hnErrorDetails,
} from '@hieno/angular/field'
import {
  BrnFieldA11yService,
  BrnFieldControlDescribedBy,
} from '@spartan-ng/brain/field'
import { ReactiveStateTracker } from '@spartan-ng/brain/forms'

/** How the options of a group are placed. */
export type HnSelectionGroupDirection = 'vertical' | 'horizontal'

/** A field of Signal Forms, or a control of Reactive Forms. */
export type HnGroupControl =
  | (() => Pick<FieldState<unknown>, 'errors' | 'invalid' | 'touched'>)
  | AbstractControl

let nextId = 0

/**
 * A radio button, which has the same control as the others in its group.
 *
 * @internal
 */
export abstract class HnGroupRadio {
  abstract readonly boundControl: Signal<HnGroupControl | undefined>
  /** Whether the control needs a value. Not a signal, as in `HnFieldControl`. */
  abstract isRequired(): boolean
}

/**
 * A native fieldset that holds related checkboxes or radio buttons, with one error and
 * helper text for all of them. Each option is an `hn-field`.
 *
 * @import import { HnSelectionGroup } from '@hieno/angular/selection-group'
 */
@Component({
  selector: 'fieldset[hnSelectionGroup]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/selection-group.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    BrnFieldA11yService,
    { provide: HnErrorSource, useExisting: forwardRef(() => HnSelectionGroup) },
  ],
  hostDirectives: [
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: {
    class: 'hn-selection-group',
    // ARIA allows the required and invalid states on a radio group, but not on the group
    // that a fieldset is by itself.
    '[attr.role]': 'radio() ? "radiogroup" : null',
    '[attr.aria-invalid]': 'radio() && isErrorShown() ? "true" : null',
    '[attr.aria-required]': 'radio() && isRequired() ? "true" : null',
    '[attr.data-direction]': 'direction()',
    '[attr.data-invalid]': 'isErrorShown() ? "" : null',
    '[attr.data-required]': 'isRequired() ? "" : null',
    '(focusin)': 'enter()',
    '(focusout)': 'leave($event)',
    '(mousedown)': 'press()',
  },
})
export class HnSelectionGroup implements HnErrorSource {
  private readonly element =
    inject<ElementRef<HTMLFieldSetElement>>(ElementRef).nativeElement
  private readonly errorRule = inject(HnTouchedOrSubmitted)
  private readonly formGroup = inject(FormGroupDirective, { optional: true })
  private readonly ngForm = inject(NgForm, { optional: true })

  /** @internal The name of radio buttons without their own. */
  readonly radioName = `hn-selection-group-${++nextId}`

  /** How the options are placed. */
  readonly direction = input<HnSelectionGroupDirection>('vertical')

  /**
   * Whether people have to choose an option. It only marks the legend, so add a rule to
   * the form too. Radio buttons set it by themselves.
   */
  readonly required = input(false, { transform: booleanAttribute })

  /**
   * The part of the form that has the error of the group, such as the parent of the
   * checkboxes. Radio buttons set it by themselves.
   */
  readonly control = input<HnGroupControl>()

  protected readonly radio = contentChild(HnGroupRadio, { descendants: true })

  private readonly boundControl = computed(
    () => this.control() ?? this.radio()?.boundControl(),
  )
  private readonly reactive = signal<ReactiveStateTracker | undefined>(
    undefined,
  )

  // People move through the options before they have finished, and each step marks the
  // control as touched. So the first visit to the group has to end before an error shows.
  private readonly isFirstVisit = signal(false)

  private isPressed = false

  private readonly state = computed(() => {
    const control = this.boundControl()
    if (!control) return undefined

    if (control instanceof AbstractControl) {
      const state = this.reactive()?.controlState()
      return {
        touched: state?.touched ?? false,
        needsError: state?.spartanInvalid ?? false,
        firstError: Object.entries(state?.errors ?? {})[0],
      }
    }

    const field = control()
    const error = field.errors()[0]
    return {
      touched: field.touched(),
      needsError: field.invalid() && field.touched(),
      firstError: error && hnErrorDetails(error),
    }
  })

  /** @internal */
  readonly isErrorShown = computed(
    () =>
      // An option can be invalid while the group itself has no error.
      Boolean(this.state()?.needsError && this.state()?.firstError) &&
      !this.isFirstVisit(),
  )

  /** @internal */
  readonly firstError = computed(() => this.state()?.firstError)

  constructor() {
    effect((onCleanup) => {
      const control = this.boundControl()
      if (!(control instanceof AbstractControl)) return

      const tracker = untracked(
        () =>
          new ReactiveStateTracker(
            // Brain reads only the control.
            { control } as NgControl,
            this.errorRule,
            this.formGroup,
            this.ngForm,
          ),
      )
      this.reactive.set(tracker)
      onCleanup(() => {
        tracker.destroy()
        this.reactive.set(undefined)
      })
    })
  }

  protected isRequired(): boolean {
    return this.required() || Boolean(this.radio()?.isRequired())
  }

  protected enter() {
    if (this.isFirstVisit() || this.state()?.touched) return

    this.isFirstVisit.set(true)
    this.element.form?.addEventListener(
      'submit',
      () => this.isFirstVisit.set(false),
      { once: true },
    )
  }

  protected leave({ relatedTarget }: FocusEvent) {
    if (
      !this.isPressed &&
      !this.element.contains(relatedTarget as Node | null)
    ) {
      this.isFirstVisit.set(false)
    }
  }

  // A press on a label takes focus away, and the release gives it to the option. Until
  // then, people have not left the group.
  protected press() {
    this.isPressed = true
    const { ownerDocument } = this.element
    const release = () => {
      this.isPressed = false
      if (!this.element.contains(ownerDocument.activeElement)) {
        this.isFirstVisit.set(false)
      }
    }
    // The click, which moves focus, comes after this event.
    ownerDocument.addEventListener('mouseup', () => setTimeout(release), {
      once: true,
    })
  }
}
