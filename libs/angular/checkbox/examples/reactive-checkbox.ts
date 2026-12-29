import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'

@Component({
  selector: 'app-reactive-checkbox',
  imports: [HnCheckbox, HnField, HnFieldError, HnLabel, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <input type="checkbox" hnCheckbox [formControl]="terms" />
      <label hnLabel>I accept the terms of use</label>
      <hn-field-error
        [texts]="{ required: 'Accept the terms of use to continue' }"
      />
    </hn-field>
  `,
})
export class ReactiveCheckbox {
  protected readonly terms = new FormControl(false, {
    nonNullable: true,
    validators: Validators.requiredTrue,
  })
}
