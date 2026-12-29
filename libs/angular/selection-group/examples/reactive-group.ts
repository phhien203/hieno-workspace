import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  type AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnField, HnFieldError, HnLabel, HnLegend } from '@hieno/angular/field'
import { HnSelectionGroup } from '@hieno/angular/selection-group'

function atLeastOne({ value }: AbstractControl<Record<string, boolean>>) {
  return Object.values(value).some(Boolean)
    ? null
    : { none: { message: 'Choose the languages that you speak' } }
}

@Component({
  selector: 'app-reactive-group',
  imports: [
    HnCheckbox,
    HnField,
    HnFieldError,
    HnLabel,
    HnLegend,
    HnSelectionGroup,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset
      hnSelectionGroup
      required
      [formGroup]="languages"
      [control]="languages"
    >
      <legend hnLegend>Languages</legend>

      <hn-field>
        <input type="checkbox" hnCheckbox formControlName="finnish" />
        <label hnLabel>Finnish</label>
      </hn-field>

      <hn-field>
        <input type="checkbox" hnCheckbox formControlName="swedish" />
        <label hnLabel>Swedish</label>
      </hn-field>

      <hn-field-error />
    </fieldset>
  `,
})
export class ReactiveGroup {
  protected readonly languages = new FormGroup(
    {
      finnish: new FormControl(false, { nonNullable: true }),
      swedish: new FormControl(false, { nonNullable: true }),
    },
    { validators: atLeastOne },
  )
}
