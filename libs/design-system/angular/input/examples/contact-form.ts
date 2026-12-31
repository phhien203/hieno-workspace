import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import {
  FormField,
  FormRoot,
  email,
  form,
  minLength,
  required,
} from '@angular/forms/signals'
import { HnButton } from '@hieno/angular/button'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'

@Component({
  selector: 'app-contact-form',
  imports: [
    FormField,
    FormRoot,
    HnButton,
    HnField,
    HnFieldError,
    HnHelperText,
    HnInput,
    HnLabel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formRoot]="contact" class="form">
      <p>Fields marked with * are required.</p>

      <hn-field>
        <label hnLabel>Name</label>
        <input hnInput autocomplete="name" [formField]="contact.name" />
        <hn-field-error />
      </hn-field>

      <hn-field>
        <label hnLabel>Email</label>
        <input
          hnInput
          type="email"
          autocomplete="email"
          [formField]="contact.email"
        />
        <hn-field-error />
        <hn-helper-text>We reply to this address.</hn-helper-text>
      </hn-field>

      <hn-field>
        <label hnLabel>Postal code</label>
        <input
          hnInput
          autocomplete="postal-code"
          inputmode="numeric"
          [formField]="contact.postalCode"
        />
        <hn-field-error />
      </hn-field>

      <button hnButton>Send</button>

      <p role="status">{{ sent() ? 'Thank you, ' + sent() + '.' : '' }}</p>
    </form>
  `,
  styles: `
    .form {
      display: grid;
      font-family: var(--hn-body-font-family);
      gap: 1.5rem;
      justify-items: start;
    }

    hn-field {
      inline-size: 100%;
    }

    p {
      margin: 0;
    }
  `,
})
export class ContactForm {
  protected readonly sent = signal('')

  private readonly model = signal({ name: '', email: '', postalCode: '' })

  protected readonly contact = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter your name' })
      required(path.email)
      email(path.email)
      minLength(path.postalCode, 5)
    },
    {
      submission: {
        action: async () => {
          this.sent.set(this.model().name)
          return undefined
        },
        // Moves people to the first field that they need to correct.
        onInvalid: (field) =>
          field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  )
}
