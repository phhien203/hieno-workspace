import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required, validate } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnTimeInput } from '@hieno/angular/time-input'

@Component({
  selector: 'app-visit-time',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
    HnTimeInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Time of the visit</label>
      <input hnTimeInput [formField]="visit.time" />
      <hn-field-error />
      <hn-helper-text>We are open from 8:00 to 16:00.</hn-helper-text>
    </hn-field>
  `,
})
export class VisitTime {
  protected readonly visit = form(signal({ time: '' }), (path) => {
    required(path.time, { message: 'Enter a time' })
    // Times compare as text, because every value has the form HH:mm.
    validate(path.time, ({ value }) =>
      value() && (value() < '08:00' || value() > '16:00')
        ? { kind: 'closed', message: 'Enter a time from 8:00 to 16:00' }
        : null,
    )
  })
}
