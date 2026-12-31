import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, minLength, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnInputOtp } from '@hieno/angular/input-otp'

@Component({
  selector: 'app-code-field',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnInputOtp,
    HnLabel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Code</label>
      <input hnInputOtp [formField]="login.code" />
      <hn-field-error />
      <hn-helper-text>We sent 6 digits to your phone.</hn-helper-text>
    </hn-field>
  `,
})
export class CodeField {
  protected readonly login = form(signal({ code: '' }), (path) => {
    required(path.code, { message: 'Enter the code from the message' })
    minLength(path.code, 6, { message: 'Enter all 6 digits' })
  })
}
