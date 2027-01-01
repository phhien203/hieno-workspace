import { DatePipe } from '@angular/common'
import { Component, computed, inject, input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading } from '@hieno/angular/typography'
import type { Severity } from '@property/api-contract'
import { SeverityLabel } from '@property/checklist-form'
import {
  formatAnswer,
  isFault,
  joinAnswer,
  visibleSections,
} from '@property/checklist-rules'
import { CurrentTenant, TenantBrand } from '@property/tenancy'
import { InspectionSummaryView } from '../editor/inspection-summary'
import { InspectionsApi } from '../inspections-api'

const ORDER: Record<Severity, number> = { urgent: 0, serious: 1, minor: 2 }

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
    SeverityLabel,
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
    return visibleSections(sections, answers)
      .flatMap(({ items }) => items)
      .flatMap((item) => {
        const answer = answers.find(({ itemId }) => itemId === item.id)
        return answer && isFault(item, answer.values)
          ? [
              {
                item,
                note: answer.note,
                text: joinAnswer(
                  item.question,
                  formatAnswer(item, answer.values),
                ),
              },
            ]
          : []
      })
      .sort((a, b) => ORDER[a.item.severity] - ORDER[b.item.severity])
  })

  protected print() {
    window.print()
  }
}
