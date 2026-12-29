import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnSwitch } from '@hieno/angular/switch'

@Component({
  selector: 'app-reactive-switch',
  imports: [HnField, HnLabel, HnSwitch, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Notifications</label>
      <input type="checkbox" hnSwitch [formControl]="notifications" />
    </hn-field>
  `,
})
export class ReactiveSwitch {
  protected readonly notifications = new FormControl(true, {
    nonNullable: true,
  })
}
