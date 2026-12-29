import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  type Signal,
  ViewEncapsulation,
  computed,
  contentChild,
  effect,
  forwardRef,
  inject,
  input,
} from '@angular/core'
import { FORM_FIELD, type FieldState } from '@angular/forms/signals'
import { BrnField, BrnFieldA11yService } from '@spartan-ng/brain/field'
import { BrnLabel } from '@spartan-ng/brain/label'
import {
  HN_FIELD_ERROR_TEXTS,
  type HnFieldErrorTexts,
  fieldErrorText,
} from './field-error-texts'

/** The meaning of helper text. */
export type HnHelperTextVariant = 'success'

let nextId = 0

/** @internal The kind and details of a Signal Forms error. */
export function hnErrorDetails(
  error: ReturnType<FieldState<unknown>['errors']>[number],
): [string, unknown] {
  return [error.kind, 'context' in error ? error.context : error]
}

/** Reactive Forms keeps the whole error of the control itself, with its kind. */
function isParseError([kind, details]: [string, unknown]): boolean {
  return (Object(details) as { kind?: unknown }).kind === kind
}

/**
 * What `hn-field-error` shows the error of: a field, or a group of options.
 *
 * @internal
 */
export abstract class HnErrorSource {
  /** Whether it is time to show the error. */
  abstract readonly isErrorShown: Signal<boolean>
  /** The first error, as its kind and details. */
  abstract readonly firstError: Signal<[string, unknown] | undefined>
}

/**
 * Holds one form control with its label, helper text and error, and links them for
 * assistive technology.
 *
 * @import import { HnField } from '@hieno/angular/field'
 */
@Component({
  selector: 'hn-field',
  template: `<ng-content />`,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/field.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: HnErrorSource, useExisting: forwardRef(() => HnField) },
  ],
  hostDirectives: [BrnField],
  host: { class: 'hn-field' },
})
export class HnField implements HnErrorSource {
  private readonly brain = inject(BrnField)
  private readonly formField = contentChild(FORM_FIELD, { descendants: true })

  private readonly label = contentChild(BrnLabel, { descendants: true })

  /** @internal The id of the label, for groups inside the field. */
  readonly labelId = computed(() => this.label()?.id())

  /** @internal */
  readonly isErrorShown = computed(
    () => this.brain.controlState()?.spartanInvalid ?? false,
  )

  /** @internal */
  readonly firstError = computed((): [string, unknown] | undefined => {
    // A text that is not understood also leaves the value empty. People should read what
    // is wrong with the text, not that it is missing.
    // In Signal Forms, only an error of the control itself has a `formField`.
    // Brain keeps only the last Signal Forms error of each kind.
    const fieldErrors = this.formField()?.errors() ?? []
    const error = fieldErrors.find((error) => error.formField) ?? fieldErrors[0]
    if (error) return hnErrorDetails(error)

    const errors = Object.entries(this.brain.errors() ?? {})
    return errors.find(isParseError) ?? errors[0]
  })
}

/**
 * The label of the control in the same `hn-field`.
 *
 * @import import { HnLabel } from '@hieno/angular/field'
 */
@Directive({
  selector: 'label[hnLabel]',
  hostDirectives: [{ directive: BrnLabel, inputs: ['id', 'for'] }],
  host: { class: 'hn-label' },
})
export class HnLabel {}

/**
 * The name of a `hnFieldset` or `hnSelectionGroup`. It is the first element inside it.
 *
 * @import import { HnLegend } from '@hieno/angular/field'
 */
@Directive({
  selector: 'legend[hnLegend]',
  host: { class: 'hn-legend' },
})
export class HnLegend {}

/**
 * Text that describes the control in the same `hn-field`, or the group or fieldset that
 * it is in. Screen readers announce it when it changes.
 *
 * @import import { HnHelperText } from '@hieno/angular/field'
 */
@Component({
  selector: 'hn-helper-text',
  template: `<ng-content />`,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-helper-text',
    'aria-live': 'polite',
    '[id]': 'id()',
    '[attr.data-variant]': 'variant()',
  },
})
export class HnHelperText {
  /** The native `id`. The field links it to the control. */
  readonly id = input(`hn-helper-text-${++nextId}`)

  /** The meaning, if it has one. `success` also changes the edge of the control. */
  readonly variant = input<HnHelperTextVariant>()

  constructor() {
    const links = inject(BrnFieldA11yService)
    effect((onCleanup) => {
      const id = this.id()
      links.registerDescription(id)
      onCleanup(() => links.unregisterDescription(id))
    })
  }
}

/**
 * The error of the control in the same `hn-field`, or of the `hnSelectionGroup` that it is
 * in. It appears after the person leaves the control or submits the form, and screen
 * readers announce it.
 *
 * It shows the message of the form, or else a built-in text. Content inside the element
 * replaces both.
 *
 * @import import { HnFieldError } from '@hieno/angular/field'
 */
@Component({
  selector: 'hn-field-error',
  // Screen readers announce changes inside a live region, so the element itself is
  // always present.
  template: `
    @if (source.isErrorShown()) {
      <span class="hn-field-error-message"
        ><ng-content>{{ message() }}</ng-content></span
      >
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-field-error',
    'aria-live': 'polite',
    'aria-atomic': 'true',
    '[id]': 'id()',
  },
})
export class HnFieldError {
  protected readonly source = inject(HnErrorSource)
  private readonly sharedTexts = inject(HN_FIELD_ERROR_TEXTS)

  /** The native `id`. The field links it to the control while there is an error. */
  readonly id = input(`hn-field-error-${++nextId}`)

  /** Built-in texts to replace in this field. The others stay the same. */
  readonly texts = input<Partial<HnFieldErrorTexts>>({})

  protected readonly message = computed(() => {
    const [kind, details] = this.source.firstError() ?? ['invalid', null]
    return fieldErrorText(kind, details, {
      ...this.sharedTexts(),
      ...this.texts(),
    })
  })

  constructor() {
    const links = inject(BrnFieldA11yService)
    effect((onCleanup) => {
      if (!this.source.isErrorShown()) return
      const id = this.id()
      links.registerError(id)
      onCleanup(() => links.unregisterError(id))
    })
  }
}
