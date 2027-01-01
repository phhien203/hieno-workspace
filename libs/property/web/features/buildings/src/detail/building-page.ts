import { DatePipe } from '@angular/common'
import {
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core'
import { Router, RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnDialog, HnDialogActions } from '@hieno/angular/dialog'
import { HnField, HnHelperText, HnLabel, HnLegend } from '@hieno/angular/field'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnLink } from '@hieno/angular/link'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnStatusLabel } from '@hieno/angular/status-label'
import { HnHeading } from '@hieno/angular/typography'
import type { ChecklistChoice } from '@property/api-contract'
import { SeverityLabel } from '@property/checklist-form'
import { KIND_NAMES, joinAnswer } from '@property/checklist-rules'
import { CurrentTenant } from '@property/tenancy'
import { BuildingsApi } from '../buildings-api'

/** One building, with its faults and inspections. */
@Component({
  selector: 'property-building-page',
  imports: [
    DatePipe,
    HnButton,
    HnDialog,
    HnDialogActions,
    HnField,
    HnHelperText,
    HnLabel,
    HnLegend,
    HnRadioButton,
    HnSelectionGroup,
    SeverityLabel,
    HnEmpty,
    HnEmptyActions,
    HnEmptyHeading,
    HnHeading,
    HnLink,
    HnLoadingSpinner,
    HnNotification,
    HnStatusLabel,
    RouterLink,
  ],
  providers: [BuildingsApi],
  templateUrl: './building-page.html',
  styleUrl: './building-page.css',
})
export class BuildingPage {
  protected readonly api = inject(BuildingsApi)
  protected readonly current = inject(CurrentTenant)
  private readonly router = inject(Router)
  private readonly destroyRef = inject(DestroyRef)

  /** The router sets it from the address. */
  readonly buildingId = input.required<string>()

  protected readonly joinAnswer = joinAnswer
  protected readonly kindNames = KIND_NAMES
  protected readonly canUpdate = this.current.can('building.update')
  protected readonly canReadInspections = this.current.can('inspection.read')
  protected readonly canInspect = this.current.can('inspection.perform')

  protected readonly result = this.api.one(() => this.buildingId())
  protected readonly inspections = this.api.inspections(() =>
    this.canReadInspections ? this.buildingId() : undefined,
  )
  protected readonly faults = this.api.faults(() =>
    this.canReadInspections ? this.buildingId() : undefined,
  )

  protected readonly hasDraft = computed(
    () =>
      this.inspections.hasValue() &&
      this.inspections.value().items.some(({ editable }) => editable),
  )
  protected readonly isStarting = signal(false)
  protected readonly problem = signal('')
  protected readonly isChoosing = signal(false)
  protected readonly choices = signal<readonly ChecklistChoice[]>([])
  protected readonly chosen = signal('')

  /** Starts at once, or asks which checklist when there are several. */
  protected start() {
    return this.run(async () => {
      const choices = await this.api.checklistChoices(this.buildingId())
      this.choices.set(choices)
      this.chosen.set(choices[0]?.id ?? '')
      if (this.hasDraft() || choices.length === 1) {
        await this.open(this.chosen())
      } else if (choices.length === 0) {
        this.problem.set(
          'Your company has not published a checklist for this type of building yet.',
        )
      } else {
        this.isChoosing.set(true)
      }
    })
  }

  protected startWith(checklistId: string) {
    this.isChoosing.set(false)
    return this.run(() => this.open(checklistId))
  }

  private async run(action: () => Promise<void>) {
    if (this.isStarting()) return

    this.isStarting.set(true)
    this.problem.set('')
    try {
      await action()
    } catch {
      this.problem.set('Check your connection, and try again.')
    } finally {
      this.isStarting.set(false)
    }
  }

  private async open(checklistId: string) {
    const { id } = await this.api.startInspection(
      this.buildingId(),
      checklistId,
    )
    // People can go to another page or company in the meantime. Do not pull them back.
    if (this.destroyRef.destroyed) return

    await this.router.navigate(this.current.link('inspections', id))
  }
}
