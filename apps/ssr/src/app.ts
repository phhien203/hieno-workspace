import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, email, form, required } from '@angular/forms/signals'
import { HnButton } from '@hieno/angular/button'
import { HnCheckbox } from '@hieno/angular/checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import { HnFieldset } from '@hieno/angular/fieldset'
import { HnInput } from '@hieno/angular/input'
import { HnNumberInput } from '@hieno/angular/number-input'
import { HnPasswordInput } from '@hieno/angular/password-input'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { HnSwitch } from '@hieno/angular/switch'
import { HnTextarea } from '@hieno/angular/textarea'

@Component({
  selector: 'app-root',
  imports: [
    FormField,
    HnButton,
    HnCheckbox,
    HnField,
    HnFieldError,
    HnFieldset,
    HnHelperText,
    HnInput,
    HnLabel,
    HnLegend,
    HnNumberInput,
    HnPasswordInput,
    HnRadioButton,
    HnSelectionGroup,
    HnSwitch,
    HnTextarea,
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

      <fieldset hnFieldset border>
        <legend hnLegend>Booking</legend>

        <hn-field>
          <label hnLabel>Guests</label>
          <hn-number-input>
            <input hnInput type="number" [formField]="booking.guests" />
          </hn-number-input>
        </hn-field>

        <hn-field>
          <label hnLabel>Password</label>
          <hn-password-input>
            <input hnInput type="password" [formField]="booking.password" />
          </hn-password-input>
        </hn-field>

        <hn-field>
          <label hnLabel>Message</label>
          <textarea hnTextarea [formField]="booking.message"></textarea>
        </hn-field>

        <fieldset hnSelectionGroup>
          <legend hnLegend>Room</legend>
          <hn-field>
            <input
              type="radio"
              hnRadioButton
              value="small"
              [formField]="booking.room"
            />
            <label hnLabel>Small</label>
          </hn-field>
          <hn-field>
            <input
              type="radio"
              hnRadioButton
              value="large"
              [formField]="booking.room"
            />
            <label hnLabel>Large</label>
          </hn-field>
          <hn-field-error />
        </fieldset>

        <hn-field>
          <input type="checkbox" hnCheckbox [formField]="booking.terms" />
          <label hnLabel>I accept the terms</label>
        </hn-field>

        <hn-field>
          <label hnLabel>Reminders</label>
          <input type="checkbox" hnSwitch [formField]="booking.reminders" />
        </hn-field>
      </fieldset>
    </main>
  `,
})
export class App {
  protected readonly count = signal(0)
  protected readonly contact = form(signal({ email: '' }), (path) => {
    required(path.email)
    email(path.email)
  })
  protected readonly booking = form(
    signal({
      guests: 2,
      password: '',
      message: '',
      room: '',
      terms: true,
      reminders: true,
    }),
    (path) => required(path.room, { message: 'Choose a room' }),
  )

  protected increase() {
    this.count.update((count) => count + 1)
  }
}
