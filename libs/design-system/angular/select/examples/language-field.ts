import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnSelect, type HnSelectOption } from '@hieno/angular/select'

@Component({
  selector: 'app-language-field',
  imports: [FormField, HnField, HnFieldError, HnHelperText, HnLabel, HnSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-select
        placeholder="Choose a language"
        [options]="languages"
        [formField]="person.language"
      />
      <hn-field-error />
      <hn-helper-text>We write to you in this language.</hn-helper-text>
    </hn-field>
  `,
})
export class LanguageField {
  protected readonly languages: HnSelectOption<string>[] = [
    { value: 'fi', label: 'Finnish' },
    { value: 'sv', label: 'Swedish' },
    { value: 'en', label: 'English' },
  ]
  protected readonly person = form(
    signal<{ language: string | null }>({ language: null }),
    (path) => {
      required(path.language, { message: 'Choose a language' })
    },
  )
}
