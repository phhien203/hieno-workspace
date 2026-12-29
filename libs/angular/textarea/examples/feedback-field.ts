import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, maxLength, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnTextarea } from '@hieno/angular/textarea'

@Component({
  selector: 'app-feedback-field',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
    HnTextarea,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Feedback</label>
      <textarea hnTextarea rows="4" [formField]="feedback.message"></textarea>
      <hn-field-error />
      <hn-helper-text>Do not include personal information.</hn-helper-text>
    </hn-field>
  `,
})
export class FeedbackField {
  protected readonly feedback = form(signal({ message: '' }), (path) => {
    required(path.message, { message: 'Write your feedback' })
    maxLength(path.message, 500)
  })
}
