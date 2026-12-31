import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, pattern, required } from '@angular/forms/signals'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'

@Component({
  selector: 'app-own-error-content',
  imports: [FormField, HnField, HnFieldError, HnInput, HnLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Case number</label>
      <input hnInput [formField]="search.caseNumber" />
      <hn-field-error>
        @if (search.caseNumber().getError('required')) {
          Enter the case number from your letter.
        } @else {
          A case number has 8 digits.
          <a href="#case-number">See where to find it</a>
        }
      </hn-field-error>
    </hn-field>
  `,
})
export class OwnErrorContent {
  protected readonly search = form(signal({ caseNumber: '' }), (path) => {
    required(path.caseNumber)
    pattern(path.caseNumber, /^\d{8}$/)
  })
}
