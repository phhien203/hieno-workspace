import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel, HnLegend } from '@hieno/angular/field'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSelectionGroup } from '@hieno/angular/selection-group'

@Component({
  selector: 'app-reactive-radio-buttons',
  imports: [
    HnField,
    HnFieldError,
    HnLabel,
    HnLegend,
    HnRadioButton,
    HnSelectionGroup,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset hnSelectionGroup>
      <legend hnLegend>Delivery</legend>

      <hn-field>
        <input
          type="radio"
          hnRadioButton
          value="post"
          [formControl]="delivery"
        />
        <label hnLabel>Post</label>
      </hn-field>

      <hn-field>
        <input
          type="radio"
          hnRadioButton
          value="pickup"
          [formControl]="delivery"
        />
        <label hnLabel>Pick up from the library</label>
      </hn-field>

      <hn-field-error
        [texts]="{ required: 'Choose how you want your order' }"
      />
    </fieldset>
  `,
})
export class ReactiveRadioButtons {
  protected readonly delivery = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
}
