import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnFile, HnFileInput } from '@hieno/angular/file-input'

@Component({
  selector: 'app-reactive-file-input',
  imports: [
    HnField,
    HnFieldError,
    HnFile,
    HnFileInput,
    HnLabel,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Photo</label>
      <hn-file-input>
        <input type="file" hnFile accept="image/*" [formControl]="photo" />
      </hn-file-input>
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveFileInput {
  protected readonly photo = new FormControl<File[]>([], {
    nonNullable: true,
    validators: Validators.required,
  })
}
