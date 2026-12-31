import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, validate } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnFile, HnFileInput } from '@hieno/angular/file-input'

@Component({
  selector: 'app-attachments-field',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnFile,
    HnFileInput,
    HnHelperText,
    HnLabel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Attachments</label>
      <hn-file-input>
        <input
          type="file"
          hnFile
          multiple
          accept=".pdf,.png"
          [maxSize]="maxSize"
          [formField]="application.files"
        />
      </hn-file-input>
      <hn-field-error />
      <hn-helper-text>PDF or PNG files of at most 1 MB each.</hn-helper-text>
    </hn-field>
  `,
})
export class AttachmentsField {
  protected readonly maxSize = 1024 * 1024
  protected readonly application = form(
    signal<{ files: File[] }>({ files: [] }),
    (path) => {
      validate(path.files, ({ value }) =>
        value().length === 0
          ? { kind: 'required', message: 'Add at least one file' }
          : null,
      )
    },
  )
}
