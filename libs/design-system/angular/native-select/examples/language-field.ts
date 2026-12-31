import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'

@Component({
  selector: 'app-language-field',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
    HnNativeSelect,
    HnNativeSelectControl,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-native-select>
        <select hnNativeSelectControl [formField]="contact.language">
          <option value="">Choose a language</option>
          <option value="fi">Finnish</option>
          <option value="sv">Swedish</option>
          <option value="en">English</option>
        </select>
      </hn-native-select>
      <hn-field-error />
      <hn-helper-text>We write to you in this language.</hn-helper-text>
    </hn-field>
  `,
})
export class LanguageField {
  protected readonly contact = form(signal({ language: '' }), (path) => {
    required(path.language, { message: 'Choose a language' })
  })
}
