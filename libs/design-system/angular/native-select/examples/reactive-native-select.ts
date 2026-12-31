import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'

@Component({
  selector: 'app-reactive-native-select',
  imports: [
    HnField,
    HnFieldError,
    HnLabel,
    HnNativeSelect,
    HnNativeSelectControl,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-native-select>
        <select hnNativeSelectControl [formControl]="language">
          <option value="">Choose a language</option>
          <option value="fi">Finnish</option>
          <option value="sv">Swedish</option>
        </select>
      </hn-native-select>
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveNativeSelect {
  protected readonly language = new FormControl('', {
    nonNullable: true,
    validators: Validators.required,
  })
}
