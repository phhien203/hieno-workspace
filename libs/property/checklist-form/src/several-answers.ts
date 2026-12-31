import {
  Component,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core'
import type { FormValueControl } from '@angular/forms/signals'
import { HnCheckbox } from '@hieno/angular/checkbox'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import {
  type HnGroupControl,
  HnSelectionGroup,
} from '@hieno/angular/selection-group'
import type { ChecklistItem } from '@property/api-contract'

/** Checkboxes for one question. The form gets the ids of the options. */
@Component({
  selector: 'property-several-answers',
  imports: [
    HnCheckbox,
    HnField,
    HnFieldError,
    HnHelperText,
    HnLabel,
    HnLegend,
    HnSelectionGroup,
  ],
  template: `
    <fieldset
      hnSelectionGroup
      [control]="state()"
      [required]="item().isRequired"
      (focusout)="leave($event)"
    >
      <legend hnLegend>{{ item().question }}</legend>
      @for (option of item().options; track option.id) {
        <hn-field>
          <input
            hnCheckbox
            type="checkbox"
            [checked]="value().includes(option.id)"
            (change)="toggle(option.id)"
          />
          <label hnLabel>{{ option.label }}</label>
        </hn-field>
      }
      <hn-field-error />
      @if (item().help; as help) {
        <hn-helper-text>{{ help }}</hn-helper-text>
      }
    </fieldset>
  `,
  styles: `
    fieldset {
      min-inline-size: 0;
    }
  `,
})
export class SeveralAnswers implements FormValueControl<readonly string[]> {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef)

  readonly item = input.required<ChecklistItem>()
  /** The field, so the group can show its error. */
  readonly state = input.required<HnGroupControl>()
  readonly value = model<readonly string[]>([])
  readonly touch = output<void>()

  /** Forms use this to go to an error. */
  focus() {
    this.element.nativeElement.querySelector('input')?.focus()
  }

  protected toggle(id: string) {
    const isChosen = this.value().includes(id)
    // They stay in the order of the checklist.
    this.value.set(
      this.item()
        .options.map((option) => option.id)
        .filter((each) =>
          each === id ? !isChosen : this.value().includes(each),
        ),
    )
  }

  protected leave({ relatedTarget }: FocusEvent) {
    if (!this.element.nativeElement.contains(relatedTarget as Node | null)) {
      this.touch.emit()
    }
  }
}
