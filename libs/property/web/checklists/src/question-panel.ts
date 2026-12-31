import { Component, computed, input, output } from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnField, HnHelperText, HnLabel, HnLegend } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { HnHeading } from '@hieno/angular/typography'
import type {
  ChecklistItem,
  ChecklistOption,
  ChecklistSection,
  QuestionType,
  Severity,
} from '@property/api-contract'
import { SEVERITY_NAMES } from '@property/checklist-form'
import { LIMITS, answersOf, hasOptions } from '@property/checklist-rules'
import { newOption, toType } from './edits'
import { TYPE_NAMES, nameOf } from './names'

/** A change. Changes in a row with the same group are one step to undo. */
export interface Edit<T> {
  readonly change: Partial<T>
  readonly group?: string
}

const valueOf = (event: Event) =>
  (event.target as HTMLInputElement | HTMLSelectElement).value

/** The settings of a question. */
@Component({
  selector: 'property-question-panel',
  imports: [
    HnButton,
    HnCheckbox,
    HnField,
    HnHeading,
    HnHelperText,
    HnInput,
    HnLabel,
    HnLegend,
    HnNativeSelect,
    HnNativeSelectControl,
    HnSelectionGroup,
  ],
  templateUrl: './question-panel.html',
  styleUrl: './panel.css',
})
export class QuestionPanel {
  readonly item = input.required<ChecklistItem>()
  readonly sections = input.required<readonly ChecklistSection[]>()
  readonly edited = output<Edit<ChecklistItem>>()
  readonly moved = output<-1 | 1>()
  readonly duplicated = output<void>()
  readonly removed = output<void>()

  protected readonly limits = LIMITS
  protected readonly types = Object.entries(TYPE_NAMES)
  protected readonly severities = Object.entries(SEVERITY_NAMES)
  protected readonly hasOptions = computed(() => hasOptions(this.item().type))

  /** The questions that the rule can depend on. */
  protected readonly sources = computed(() => {
    const all = this.sections().flatMap(({ items }) => items)
    const index = all.findIndex(({ id }) => id === this.item().id)
    return all
      .slice(0, index)
      .filter((item) => answersOf(item).length > 0)
      .map((item) => ({ item, name: nameOf(item) }))
  })
  protected readonly source = computed(
    () =>
      this.sources().find(({ item }) => item.id === this.item().askWhen?.itemId)
        ?.item,
  )
  protected readonly ruleAnswers = computed(() => {
    const source = this.source()
    return source
      ? answersOf(source).map(({ value, label }) => ({
          value,
          label: label || 'An answer without a text',
          isChosen: !!this.item().askWhen?.values.includes(value),
        }))
      : []
  })

  protected write(field: 'question' | 'help' | 'unit', event: Event) {
    this.edited.emit({ change: { [field]: valueOf(event) }, group: field })
  }

  protected setType(event: Event) {
    const type = valueOf(event) as QuestionType
    this.edited.emit({ change: toType(this.item(), type) })
  }

  protected setSeverity(event: Event) {
    this.edited.emit({ change: { severity: valueOf(event) as Severity } })
  }

  protected toggleRequired() {
    this.edited.emit({ change: { isRequired: !this.item().isRequired } })
  }

  protected setLimit(field: 'min' | 'max', event: Event) {
    const { valueAsNumber } = event.target as HTMLInputElement
    this.edited.emit({
      change: { [field]: Number.isNaN(valueAsNumber) ? null : valueAsNumber },
    })
  }

  protected editOption(
    id: string,
    change: Partial<ChecklistOption>,
    group?: string,
  ) {
    const options = this.item().options.map((option) =>
      option.id === id ? { ...option, ...change } : option,
    )
    this.edited.emit({ change: { options }, group })
  }

  protected writeOption(id: string, event: Event) {
    this.editOption(id, { label: valueOf(event) }, `option-${id}`)
  }

  protected addOption() {
    this.edited.emit({
      change: { options: [...this.item().options, newOption()] },
    })
  }

  protected removeOption(id: string) {
    const options = this.item().options.filter((option) => option.id !== id)
    this.edited.emit({ change: { options } })
  }

  protected setSource(event: Event) {
    const itemId = valueOf(event)
    this.edited.emit({
      change: { askWhen: itemId ? { itemId, values: [] } : null },
    })
  }

  protected toggleRuleAnswer(value: string) {
    const askWhen = this.item().askWhen
    if (!askWhen) return

    const values = this.ruleAnswers()
      .filter((each) => (each.value === value ? !each.isChosen : each.isChosen))
      .map((each) => each.value)
    this.edited.emit({ change: { askWhen: { ...askWhen, values } } })
  }
}
