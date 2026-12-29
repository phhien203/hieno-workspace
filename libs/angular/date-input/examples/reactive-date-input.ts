import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnDateInput, HnDatePicker } from '@hieno/angular/date-input'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'

@Component({
  selector: 'app-reactive-date-input',
  imports: [
    HnDateInput,
    HnDatePicker,
    HnField,
    HnFieldError,
    HnLabel,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Date</label>
      <hn-date-picker>
        <input hnDateInput [formControl]="date" />
      </hn-date-picker>
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveDateInput {
  protected readonly date = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
}
