import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core'
import { FormField, form, required } from '@angular/forms/signals'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnSearchInput } from '@hieno/angular/search-input'

const PLACES = ['Oulu', 'Oulainen', 'Outokumpu', 'Tampere', 'Turku']

@Component({
  selector: 'app-place-search',
  imports: [FormField, HnField, HnFieldError, HnInput, HnLabel, HnSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Municipality</label>
      <hn-search-input
        [suggestions]="suggestions()"
        (searched)="searched.set($event)"
      >
        <input hnInput type="search" [formField]="search.place" />
      </hn-search-input>
      <hn-field-error />
    </hn-field>
    <p aria-live="polite">
      @if (searched()) {
        You searched for {{ searched() }}.
      }
    </p>
  `,
})
export class PlaceSearch {
  private readonly model = signal({ place: '' })
  protected readonly search = form(this.model, (path) => {
    required(path.place, { message: 'Enter a municipality' })
  })
  protected readonly searched = signal('')

  // An app can also load these with httpResource().
  protected readonly suggestions = computed(() => {
    const text = this.model().place.toLowerCase()
    return text
      ? PLACES.filter((place) => place.toLowerCase().startsWith(text))
      : []
  })
}
