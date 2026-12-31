import { ChangeDetectionStrategy, Component } from '@angular/core'
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms'
import { HnField, HnFieldError, HnLabel } from '@hieno/angular/field'
import { HnSelect, type HnSelectOption } from '@hieno/angular/select'

@Component({
  selector: 'app-reactive-select',
  imports: [HnField, HnFieldError, HnLabel, HnSelect, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hn-field>
      <label hnLabel>Language</label>
      <hn-select [options]="languages" [formControl]="language" />
      <hn-field-error />
    </hn-field>
  `,
})
export class ReactiveSelect {
  protected readonly languages: HnSelectOption<string>[] = [
    { value: 'fi', label: 'Finnish' },
    { value: 'sv', label: 'Swedish' },
    { value: 'en', label: 'English' },
  ]
  protected readonly language = new FormControl<string | null>(
    null,
    Validators.required,
  )
}
