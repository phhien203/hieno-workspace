import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnPasswordInput } from '@hieno/angular/password-input'

@Component({
  selector: 'app-reactive-password-input',
  imports: [
    HnField,
    HnFieldError,
    HnInput,
    HnLabel,
    HnPasswordInput,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Password</label>
      <hn-password-input>
        <input
          hnInput
          type="password"
          autocomplete="current-password"
          [formControl]="password"
        />
      </hn-password-input>
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactivePasswordInput {
  protected readonly password = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
}
