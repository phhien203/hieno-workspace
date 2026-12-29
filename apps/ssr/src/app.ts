import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, email, form, required } from '@angular/forms/signals'
import { HnButton } from '@hieno/angular/button'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'

@Component({
  selector: 'app-root',
  imports: [
    FormField,
    HnButton,
    HnField,
    HnFieldError,
    HnHelperText,
    HnInput,
    HnLabel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <h1>Hieno SSR check</h1>

      <button hnButton type="button" (click)="increase()">
        Pressed {{ count() }} times
      </button>

      <a hnButton href="#top">Link</a>
      <a hnButton href="#top" disabled>Disabled link</a>

      <div class="token-override">
        <button hnButton type="button">Token</button>
      </div>

      <button hnButton type="button" class="property-override">Property</button>

      <button hnButton type="button" class="class-override">Class</button>

      <hn-field>
        <label hnLabel>Email</label>
        <input hnInput type="email" [formField]="contact.email" />
        <hn-field-error />
        <hn-helper-text>We reply here</hn-helper-text>
      </hn-field>
    </main>
  `,
})
export class App {
  protected readonly count = signal(0)
  protected readonly contact = form(signal({ email: '' }), (path) => {
    required(path.email)
    email(path.email)
  })

  protected increase() {
    this.count.update((count) => count + 1)
  }
}
