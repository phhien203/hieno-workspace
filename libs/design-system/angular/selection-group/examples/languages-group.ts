import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, validate } from '@angular/forms/signals'
import { HnCheckbox } from '@hieno/angular/checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import { HnSelectionGroup } from '@hieno/angular/selection-group'

@Component({
  selector: 'app-languages-group',
  imports: [
    FormField,
    HnCheckbox,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
    HnLegend,
    HnSelectionGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset hnSelectionGroup required [control]="service.languages">
      <legend hnLegend>Languages</legend>

      <hn-field>
        <input
          type="checkbox"
          hnCheckbox
          [formField]="service.languages.finnish"
        />
        <label hnLabel>Finnish</label>
      </hn-field>

      <hn-field>
        <input
          type="checkbox"
          hnCheckbox
          [formField]="service.languages.swedish"
        />
        <label hnLabel>Swedish</label>
      </hn-field>

      <hn-field-error />
      <hn-helper-text>Choose at least one.</hn-helper-text>
    </fieldset>
  `,
})
export class LanguagesGroup {
  protected readonly service = form(
    signal({ languages: { finnish: false, swedish: false } }),
    (path) => {
      validate(path.languages, ({ value }) =>
        Object.values(value()).some(Boolean)
          ? undefined
          : { kind: 'none', message: 'Choose the languages that you speak' },
      )
    },
  )
}
