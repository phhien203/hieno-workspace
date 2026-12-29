import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required } from '@angular/forms/signals'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'

@Component({
  selector: 'app-terms-field',
  imports: [FormField, HnCheckbox, HnField, HnFieldError, HnLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <input type="checkbox" hnCheckbox [formField]="order.terms" />
      <label hnLabel>I accept the terms of use</label>
      <hn-field-error />
    </hn-field>
  `,
})
export class TermsField {
  protected readonly order = form(signal({ terms: false }), (path) => {
    required(path.terms, { message: 'Accept the terms of use to continue' })
  })
}
