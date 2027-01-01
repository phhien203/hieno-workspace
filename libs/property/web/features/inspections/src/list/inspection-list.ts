import { DatePipe } from '@angular/common'
import { Component, computed, inject, input, linkedSignal } from '@angular/core'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnLink } from '@hieno/angular/link'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'
import { HnNotification } from '@hieno/angular/notification'
import { HnPagination } from '@hieno/angular/pagination'
import { HnStatusLabel } from '@hieno/angular/status-label'
import { HnTable } from '@hieno/angular/table'
import { HnHeading } from '@hieno/angular/typography'
import type { InspectionPage } from '@property/api-contract'
import { CurrentTenant } from '@property/tenancy'
import { type InspectionQuery, InspectionsApi } from '../inspections-api'

const toStatus = (value: string | undefined): InspectionQuery['status'] =>
  value === 'draft' || value === 'submitted' ? value : ''

function toPage(value: string | undefined): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/** The inspections of the company. The address holds the filter and page. */
@Component({
  selector: 'property-inspection-list',
  imports: [
    DatePipe,
    HnButton,
    HnEmpty,
    HnEmptyActions,
    HnEmptyHeading,
    HnField,
    HnHeading,
    HnLabel,
    HnLink,
    HnNativeSelect,
    HnNativeSelectControl,
    HnNotification,
    HnPagination,
    HnStatusLabel,
    HnTable,
    RouterLink,
  ],
  providers: [InspectionsApi],
  templateUrl: './inspection-list.html',
  styles: `
    :host {
      display: grid;
      gap: var(--hn-spacing-m);
      grid-template-columns: minmax(0, 1fr);
      max-inline-size: 75rem;
    }

    .filter {
      max-inline-size: 18rem;
    }

    .status {
      color: var(--hn-color-text-muted);
      margin: 0;
      min-block-size: 1lh;
    }
  `,
})
export class InspectionList {
  private readonly router = inject(Router)
  private readonly route = inject(ActivatedRoute)
  protected readonly current = inject(CurrentTenant)

  // The router sets these from the address.
  readonly status = input('', { transform: toStatus })
  readonly page = input(1, { transform: toPage })

  protected readonly result = inject(InspectionsApi).list(() => ({
    status: this.status(),
    page: this.page(),
  }))

  /** The last page that we got, so the table stays while the next one loads. */
  protected readonly shown = linkedSignal<
    InspectionPage | undefined,
    InspectionPage | undefined
  >({
    source: () => (this.result.hasValue() ? this.result.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  })

  protected readonly message = computed(() => {
    if (this.result.error()) return ''
    if (this.result.isLoading()) return 'Loading inspections…'
    const total = this.shown()?.total ?? 0
    return total === 1 ? '1 inspection' : `${total} inspections`
  })

  protected filterBy(event: Event) {
    this.open({
      status: toStatus((event.target as HTMLSelectElement).value),
      page: 1,
    })
  }

  protected open(change: Partial<InspectionQuery>) {
    void this.router.navigateByUrl(this.urlFor(change))
  }

  protected readonly pageHref = (page: number) =>
    this.router.serializeUrl(this.urlFor({ page }))

  /** Leaves defaults out of the address. */
  private urlFor(change: Partial<InspectionQuery>) {
    const query = { status: this.status(), page: this.page(), ...change }
    return this.router.createUrlTree([], {
      relativeTo: this.route,
      queryParams: {
        status: query.status || null,
        page: query.page === 1 ? null : query.page,
      },
    })
  }
}
