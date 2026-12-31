import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnSearchInput } from '@hieno/angular/search-input'

@Component({
  selector: 'app-reactive-search-input',
  imports: [HnField, HnInput, HnLabel, HnSearchInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Search the site</label>
      <hn-search-input (searched)="searched.set($event)">
        <input hnInput type="search" [formControl]="query" />
      </hn-search-input>
    </hn-field>
    <p aria-live="polite">
      @if (searched()) {
        You searched for {{ searched() }}.
      }
    </p>
  `,
})
export class ReactiveSearchInput {
  protected readonly query = new FormControl('', { nonNullable: true })
  protected readonly searched = signal('')
}
