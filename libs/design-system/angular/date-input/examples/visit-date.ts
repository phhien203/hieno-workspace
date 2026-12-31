import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required, validate } from '@angular/forms/signals'
import { HnDateInput, HnDatePicker } from '@hieno/angular/date-input'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'

@Component({
  selector: 'app-visit-date',
  imports: [
    FormField,
    HnDateInput,
    HnDatePicker,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Date of the visit</label>
      <hn-date-picker [min]="first" [max]="last">
        <input hnDateInput [formField]="visit.date" />
      </hn-date-picker>
      <hn-field-error />
      <hn-helper-text>Write the date as day.month.year.</hn-helper-text>
    </hn-field>
  `,
})
export class VisitDate {
  protected readonly first = '2024-06-03'
  protected readonly last = '2024-08-30'
  protected readonly visit = form(signal({ date: '' }), (path) => {
    required(path.date, { message: 'Enter a date' })
    // People can type any date. Dates compare as text, because every value has the form
    // YYYY-MM-DD.
    validate(path.date, ({ value }) =>
      value() && (value() < this.first || value() > this.last)
        ? { kind: 'closed', message: 'Enter a date from 3.6.2024 to 30.8.2024' }
        : null,
    )
  })
}
