import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnTimeInput } from '@hieno/angular/time-input'

@Component({
  selector: 'app-reactive-time-input',
  imports: [HnField, HnFieldError, HnLabel, HnTimeInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Time</label>
      <input hnTimeInput [formControl]="time" />
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveTimeInput {
  protected readonly time = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
}
