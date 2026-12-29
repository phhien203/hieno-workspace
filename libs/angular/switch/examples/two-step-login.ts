import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, required } from '@angular/forms/signals'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnSwitch } from '@hieno/angular/switch'

@Component({
  selector: 'app-two-step-login',
  imports: [FormField, HnField, HnFieldError, HnLabel, HnSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Two-step login</label>
      <input type="checkbox" hnSwitch [formField]="account.twoStepLogin" />
      <hn-field-error />
    </hn-field>
  `,
})
export class TwoStepLogin {
  protected readonly account = form(signal({ twoStepLogin: false }), (path) => {
    required(path.twoStepLogin, {
      message: 'Administrators have to use two-step login',
    })
  })
}
