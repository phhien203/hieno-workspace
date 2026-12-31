import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, form, max, min } from '@angular/forms/signals'
import { HnField, HnHelperText, HnLabel } from '@hieno/angular/field'
import { HnSlider } from '@hieno/angular/slider'

@Component({
  selector: 'app-distance-field',
  imports: [FormField, HnField, HnHelperText, HnLabel, HnSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Distance: {{ search.distance().value() }} km</label>
      <input
        type="range"
        hnSlider
        step="5"
        [attr.aria-valuetext]="search.distance().value() + ' kilometres'"
        [formField]="search.distance"
      />
      <hn-helper-text>Libraries at most this far away.</hn-helper-text>
    </hn-field>
  `,
})
export class DistanceField {
  protected readonly search = form(signal({ distance: 20 }), (path) => {
    min(path.distance, 0)
    max(path.distance, 50)
  })
}
