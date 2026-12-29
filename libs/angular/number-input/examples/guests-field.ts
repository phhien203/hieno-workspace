import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, max, min, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnNumberInput } from '@hieno/angular/number-input'

@Component({
  selector: 'app-guests-field',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnInput,
    HnLabel,
    HnNumberInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Guests</label>
      <hn-number-input>
        <input hnInput type="number" [formField]="booking.guests" />
      </hn-number-input>
      <hn-field-error />
      <hn-helper-text>The sauna has room for 12 people.</hn-helper-text>
    </hn-field>
  `,
})
export class GuestsField {
  private readonly model = signal<{ guests: number | null }>({ guests: null })

  protected readonly booking = form(this.model, (path) => {
    required(path.guests, { message: 'Enter the number of guests' })
    min(path.guests, 1)
    max(path.guests, 12)
  })
}
