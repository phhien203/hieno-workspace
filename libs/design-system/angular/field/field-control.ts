import { Directive, Injectable, inject, input } from '@angular/core'
import {
  AbstractControl,
  type FormGroupDirective,
  type NgForm,
  Validators,
} from '@angular/forms'
import {
  BrnFieldControl,
  BrnFieldControlDescribedBy,
} from '@spartan-ng/brain/field'
import { ErrorStateMatcher } from '@spartan-ng/brain/forms'
import { BrnInput } from '@spartan-ng/brain/input'

/**
 * Shows errors after the person leaves the control or submits the form. The default of
 * Brain ignores that a `[formGroup]` was submitted.
 *
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class HnTouchedOrSubmitted extends ErrorStateMatcher {
  override isInvalid(
    control: AbstractControl | null,
    form: FormGroupDirective | NgForm | null,
  ): boolean {
    return Boolean(control?.invalid && (control.touched || form?.submitted))
  }
}

/** @internal Whether Reactive Forms requires a value. */
export function hnIsRequired(control: unknown): boolean {
  return (
    control instanceof AbstractControl &&
    (control.hasValidator(Validators.required) ||
      control.hasValidator(Validators.requiredTrue))
  )
}

/**
 * What every native control in an `hn-field` has in common: its id, and its links and
 * state for assistive technology. Brain names it after inputs, but it works on any control.
 *
 * @internal
 */
@Directive({
  providers: [
    { provide: ErrorStateMatcher, useExisting: HnTouchedOrSubmitted },
  ],
  hostDirectives: [
    // Brain binds these attributes, and would otherwise remove the values of the app.
    { directive: BrnInput, inputs: ['id', 'aria-invalid'] },
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: {
    '[attr.aria-required]': 'ariaRequired() ?? requiredByReactiveForms()',
  },
})
export class HnFieldControl {
  private readonly control = inject(BrnFieldControl, { self: true })

  /** The native `aria-required`. By default it follows `Validators.required`. */
  readonly ariaRequired = input<boolean | 'true' | 'false'>(undefined, {
    alias: 'aria-required',
  })

  // Signal Forms sets the native `required` attribute, but Reactive Forms does not.
  // This is not a signal, because a change of validators does not notify anyone.
  protected requiredByReactiveForms(): 'true' | null {
    return hnIsRequired(this.control.ngControl?.control) ? 'true' : null
  }
}
