import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSelectionGroup } from '@hieno/angular/selection-group'

@Component({
  selector: 'app-delivery-group',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
    HnLegend,
    HnRadioButton,
    HnSelectionGroup,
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
          [formField]="order.delivery"
        />
        <label hnLabel>Post</label>
        <hn-helper-text>Takes three days.</hn-helper-text>
      </hn-field>

      <hn-field>
        <input
          type="radio"
          hnRadioButton
          value="pickup"
          [formField]="order.delivery"
        />
        <label hnLabel>Pick up from the library</label>
      </hn-field>

      <hn-field-error />
    </fieldset>
  `,
})
export class DeliveryGroup {
  protected readonly order = form(signal({ delivery: '' }), (path) => {
    required(path.delivery, { message: 'Choose how you want your order' })
  })
}
