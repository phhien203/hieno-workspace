import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'

@Component({
  selector: 'app-reactive-form',
  imports: [
    HnField,
    HnFieldError,
    HnHelperText,
    HnInput,
    HnLabel,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Email</label>
      <input hnInput type="email" autocomplete="email" [formControl]="email" />
      <hn-field-error />
      <hn-helper-text>We send the decision to this address.</hn-helper-text>
    </hn-field>
  `,
})
export class ReactiveForm {
  protected readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  })
}
