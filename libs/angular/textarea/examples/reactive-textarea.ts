import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnTextarea } from '@hieno/angular/textarea'

@Component({
  selector: 'app-reactive-textarea',
  imports: [HnField, HnFieldError, HnLabel, HnTextarea, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Feedback</label>
      <textarea hnTextarea rows="4" [formControl]="message"></textarea>
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveTextarea {
  protected readonly message = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(500)],
  })
}
