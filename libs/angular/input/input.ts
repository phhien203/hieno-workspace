import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  ViewEncapsulation,
  inject,
  input,
} from '@angular/core'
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
 */
@Injectable()
class TouchedOrSubmitted extends ErrorStateMatcher {
  override isInvalid(
    control: AbstractControl | null,
    form: FormGroupDirective | NgForm | null,
  ): boolean {
    return Boolean(control?.invalid && (control.touched || form?.submitted))
  }
}

/**
 * A native text input with the Hieno appearance. Place it in an `hn-field`.
 *
 * @import import { HnInput } from '@hieno/angular/input'
 */
@Component({
  selector: 'input[hnInput]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: ErrorStateMatcher, useClass: TouchedOrSubmitted }],
  hostDirectives: [
    // Brain binds these attributes, and would otherwise remove the values of the app.
    { directive: BrnInput, inputs: ['id', 'aria-invalid'] },
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: {
    class: 'hn-input',
    '[attr.aria-required]': 'ariaRequired() ?? requiredByReactiveForms()',
  },
})
export class HnInput {
  private readonly control = inject(BrnFieldControl, { self: true })

  /** The native `aria-required`. By default it follows `Validators.required`. */
  readonly ariaRequired = input<boolean | 'true' | 'false'>(undefined, {
    alias: 'aria-required',
  })

  // Signal Forms sets the native `required` attribute, but Reactive Forms does not.
  // This is not a signal, because a change of validators does not notify anyone.
  protected requiredByReactiveForms(): 'true' | null {
    const control = this.control.ngControl?.control
    return control instanceof AbstractControl &&
      control.hasValidator(Validators.required)
      ? 'true'
      : null
  }
}
