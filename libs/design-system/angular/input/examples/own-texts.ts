import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, email, form, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnLabel,
  hnProvideFieldErrorTexts,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'

@Component({
  selector: 'app-own-texts',
  imports: [FormField, HnField, HnFieldError, HnInput, HnLabel],
  // For the whole app, add this to the providers of the application instead.
  providers: [
    hnProvideFieldErrorTexts({
      required: 'Fyll i fältet',
      email: 'Ange en e-postadress, till exempel namn@example.com',
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="sv" class="fields">
      <hn-field>
        <label hnLabel>E-post</label>
        <input
          hnInput
          type="email"
          autocomplete="email"
          [formField]="contact.email"
        />
        <hn-field-error />
      </hn-field>

      <hn-field>
        <label hnLabel>Namn</label>
        <input hnInput autocomplete="name" [formField]="contact.name" />
        <hn-field-error [texts]="{ required: 'Ange ditt namn' }" />
      </hn-field>
    </div>
  `,
  styles: `
    .fields {
      display: grid;
      gap: 1.5rem;
    }
  `,
})
export class OwnTexts {
  protected readonly contact = form(signal({ email: '', name: '' }), (path) => {
    required(path.email)
    email(path.email)
    required(path.name)
  })
}
