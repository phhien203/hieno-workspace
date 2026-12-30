import { DatePipe } from '@angular/common'
import { Component, computed, inject, input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading } from '@hieno/angular/typography'
import { CurrentTenant, TenantBrand } from '@property/tenancy'
import { InspectionSummaryView } from './inspection-summary'
import { InspectionsApi } from './inspections-api'

/** A submitted inspection with the brand of the company, for a building owner to read on paper. */
@Component({
  selector: 'property-inspection-report',
  imports: [
    DatePipe,
    HnButton,
    HnEmpty,
    HnEmptyActions,
    HnEmptyHeading,
    HnHeading,
    HnLoadingSpinner,
    HnNotification,
    InspectionSummaryView,
    RouterLink,
  ],
  providers: [InspectionsApi],
  templateUrl: './inspection-report.html',
  styleUrl: './inspection-report.css',
})
export class InspectionReport {
  protected readonly current = inject(CurrentTenant)
  protected readonly brand = inject(TenantBrand).brand

  /** The router sets it from the address. */
  readonly inspectionId = input.required<string>()

  protected readonly result = inject(InspectionsApi).one(() =>
    this.inspectionId(),
  )

  protected readonly faults = computed(() => {
    if (!this.result.hasValue()) return []

    const { answers, sections } = this.result.value()
    const questions = new Map(
      sections.flatMap(({ items }) =>
        items.map(({ id, question }) => [id, question]),
      ),
    )
    return answers
      .filter(({ result }) => result === 'fail')
      .map(({ itemId, note }) => ({
        itemId,
        note,
        question: questions.get(itemId),
      }))
  })

  protected print() {
    window.print()
  }
}
