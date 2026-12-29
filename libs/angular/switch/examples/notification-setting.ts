import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form } from '@angular/forms/signals'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnSwitch } from '@hieno/angular/switch'

@Component({
  selector: 'app-notification-setting',
  imports: [FormField, HnField, HnLabel, HnSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Notifications</label>
      <input type="checkbox" hnSwitch [formField]="settings.notifications" />
    </hn-field>

    <p>
      {{
        settings.notifications().value()
          ? 'We tell you about changes.'
          : 'We do not send you anything.'
      }}
    </p>
  `,
  styles: `
    p {
      font-family: var(--hn-body-font-family);
    }
  `,
})
export class NotificationSetting {
  protected readonly settings = form(signal({ notifications: false }))
}
