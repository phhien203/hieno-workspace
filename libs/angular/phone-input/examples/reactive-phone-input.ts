import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnPhoneInput } from '@hieno/angular/phone-input'

@Component({
  selector: 'app-reactive-phone-input',
  imports: [HnField, HnFieldError, HnLabel, HnPhoneInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Phone number</label>
      <input hnPhoneInput [formControl]="phone" />
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactivePhoneInput {
  protected readonly phone = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
}
