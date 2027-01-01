import { Component, computed, input, output } from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnField, HnHelperText, HnLabel, HnLegend } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import type { BuildingKind, ChecklistSection } from '@property/api-contract'
import { BUILDING_KINDS, KIND_NAMES, LIMITS } from '@property/checklist-rules'
import type { Edit } from './question-panel'

/** The settings of a section. */
@Component({
  selector: 'property-section-panel',
  imports: [
    HnButton,
    HnCheckbox,
    HnField,
    HnHelperText,
    HnInput,
    HnLabel,
    HnLegend,
    HnSelectionGroup,
  ],
  template: `
    <hn-field>
      <label hnLabel>Title</label>
      <input
        hnInput
        autocomplete="off"
        class="first"
        [attr.maxlength]="limits.title"
        [value]="section().title"
        (input)="rename($event)"
      />
    </hn-field>
    <fieldset hnSelectionGroup>
      <legend hnLegend>Ask only in these buildings</legend>
      @for (kind of kinds(); track kind.id) {
        <hn-field>
          <input
            hnCheckbox
            type="checkbox"
            [checked]="kind.isChosen"
            (change)="toggle(kind.id)"
          />
          <label hnLabel>{{ kind.name }}</label>
        </hn-field>
      }
      <hn-helper-text
        >Without a choice, it is in every inspection.</hn-helper-text
      >
    </fieldset>
    <div class="actions">
      <button
        hnButton
        size="small"
        type="button"
        variant="secondary"
        (click)="moved.emit(-1)"
      >
        Move up
      </button>
      <button
        hnButton
        size="small"
        type="button"
        variant="secondary"
        (click)="moved.emit(1)"
      >
        Move down
      </button>
      <button
        hnButton
        size="small"
        type="button"
        variant="secondary"
        (click)="removed.emit()"
      >
        Remove section
      </button>
    </div>
  `,
  styleUrl: './panel.css',
})
export class SectionPanel {
  readonly section = input.required<ChecklistSection>()
  readonly edited = output<Edit<ChecklistSection>>()
  readonly moved = output<-1 | 1>()
  readonly removed = output<void>()

  protected readonly limits = LIMITS
  protected readonly kinds = computed(() =>
    BUILDING_KINDS.map((id) => ({
      id,
      name: KIND_NAMES[id],
      isChosen: this.section().buildingKinds.includes(id),
    })),
  )

  protected rename(event: Event) {
    this.edited.emit({
      change: { title: (event.target as HTMLInputElement).value },
      group: 'title',
    })
  }

  protected toggle(kind: BuildingKind) {
    const buildingKinds = this.kinds()
      .filter(({ id, isChosen }) => (id === kind ? !isChosen : isChosen))
      .map(({ id }) => id)
    this.edited.emit({ change: { buildingKinds } })
  }
}
