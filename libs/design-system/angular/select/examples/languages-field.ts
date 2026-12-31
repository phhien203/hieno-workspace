import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, validate } from '@angular/forms/signals'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnMultiSelect, type HnSelectOption } from '@hieno/angular/select'

@Component({
  selector: 'app-languages-field',
  imports: [FormField, HnField, HnFieldError, HnLabel, HnMultiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Languages that you speak</label>
      <hn-multi-select
        placeholder="Choose languages"
        [options]="languages"
        [formField]="person.languages"
      />
      <hn-field-error />
    </hn-field>
  `,
})
export class LanguagesField {
  protected readonly languages: HnSelectOption<string>[] = [
    { value: 'fi', label: 'Finnish' },
    { value: 'sv', label: 'Swedish' },
    { value: 'en', label: 'English' },
  ]
  protected readonly person = form(
    signal<{ languages: string[] }>({ languages: [] }),
    (path) => {
      validate(path.languages, ({ value }) =>
        value().length === 0
          ? { kind: 'required', message: 'Choose at least one language' }
          : null,
      )
    },
  )
}
