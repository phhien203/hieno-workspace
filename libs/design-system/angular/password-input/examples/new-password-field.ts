import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, minLength, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnPasswordInput } from '@hieno/angular/password-input'

@Component({
  selector: 'app-new-password-field',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnInput,
    HnLabel,
    HnPasswordInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>New password</label>
      <hn-password-input>
        <input
          hnInput
          type="password"
          autocomplete="new-password"
          [formField]="account.password"
        />
      </hn-password-input>
      <hn-field-error />
      <hn-helper-text>Use at least 12 characters.</hn-helper-text>
    </hn-field>
  `,
})
export class NewPasswordField {
  protected readonly account = form(signal({ password: '' }), (path) => {
    required(path.password, { message: 'Enter a password' })
    minLength(path.password, 12)
  })
}
