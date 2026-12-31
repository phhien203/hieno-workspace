import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnSlider } from '@hieno/angular/slider'

@Component({
  selector: 'app-reactive-slider',
  imports: [HnField, HnLabel, HnSlider, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Volume</label>
      <input type="range" hnSlider min="0" max="10" [formControl]="volume" />
    </hn-field>
  `,
})
export class ReactiveSlider {
  protected readonly volume = new FormControl(4, { nonNullable: true })
}
