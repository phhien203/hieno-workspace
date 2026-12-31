import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnNumberInput } from '@hieno/angular/number-input'

@Component({
  selector: 'app-reactive-number-input',
  imports: [
    HnField,
    HnFieldError,
    HnInput,
    HnLabel,
    HnNumberInput,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Guests</label>
      <hn-number-input>
        <input hnInput type="number" min="1" max="12" [formControl]="guests" />
      </hn-number-input>
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveNumberInput {
  protected readonly guests = new FormControl<number | null>(null, [
    Validators.required,
    Validators.min(1),
    Validators.max(12),
  ])
}
