import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
} from '@angular/core'
import { BrnField, BrnFieldA11yService } from '@spartan-ng/brain/field'
import { BrnLabel } from '@spartan-ng/brain/label'
import {
  HN_FIELD_ERROR_TEXTS,
  type HnFieldErrorTexts,
  fieldErrorText,
} from './field-error-texts'

/** The meaning of helper text. */
export type HnHelperTextVariant = 'default' | 'success'

let nextId = 0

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
  hostDirectives: [BrnField],
  host: { class: 'hn-field' },
})
export class HnField {}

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
 * Text that describes the control in the same `hn-field`. Screen readers announce it
 * when it changes.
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

  /** The meaning. `success` also changes the edge of the control. */
  readonly variant = input<HnHelperTextVariant>('default')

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
 * The error of the control in the same `hn-field`. It appears after the person leaves
 * the control or submits the form, and screen readers announce it.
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
    @if (isShown()) {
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
  private readonly field = inject(BrnField)
  private readonly sharedTexts = inject(HN_FIELD_ERROR_TEXTS)

  /** The native `id`. The field links it to the control while there is an error. */
  readonly id = input(`hn-field-error-${++nextId}`)

  /** Built-in texts to replace in this field. The others stay the same. */
  readonly texts = input<Partial<HnFieldErrorTexts>>({})

  protected readonly isShown = computed(
    () => this.field.controlState()?.spartanInvalid ?? false,
  )
  protected readonly message = computed(() =>
    fieldErrorText(this.field.errors(), {
      ...this.sharedTexts(),
      ...this.texts(),
    }),
  )

  constructor() {
    const links = inject(BrnFieldA11yService)
    effect((onCleanup) => {
      if (!this.isShown()) return
      const id = this.id()
      links.registerError(id)
      onCleanup(() => links.unregisterError(id))
    })
  }
}
