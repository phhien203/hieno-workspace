import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnPhoneInput } from '@hieno/angular/phone-input'

@Component({
  selector: 'app-contact-phone',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
    HnPhoneInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Phone number</label>
      <input hnPhoneInput [formField]="contact.phone" />
      <hn-field-error />
      <hn-helper-text>We call you if the delivery is late.</hn-helper-text>
    </hn-field>
  `,
})
export class ContactPhone {
  protected readonly contact = form(signal({ phone: '' }), (path) => {
    required(path.phone, { message: 'Enter your phone number' })
  })
}
