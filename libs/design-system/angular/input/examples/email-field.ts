import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, email, form, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'

@Component({
  selector: 'app-email-field',
  imports: [FormField, HnField, HnFieldError, HnHelperText, HnInput, HnLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Email</label>
      <input
        hnInput
        type="email"
        autocomplete="email"
        [formField]="contact.email"
      />
      <hn-field-error />
      <hn-helper-text>We send the decision to this address.</hn-helper-text>
    </hn-field>
  `,
})
export class EmailField {
  protected readonly contact = form(signal({ email: '' }), (path) => {
    required(path.email)
    email(path.email)
  })
}
