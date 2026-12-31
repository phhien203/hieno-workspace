import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInputOtp } from '@hieno/angular/input-otp'

@Component({
  selector: 'app-reactive-input-otp',
  imports: [HnField, HnFieldError, HnInputOtp, HnLabel, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Code</label>
      <input hnInputOtp [formControl]="code" />
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveInputOtp {
  protected readonly code = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(6)],
  })
}
