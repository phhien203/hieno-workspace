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
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnLink } from '@hieno/angular/link'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnStatusLabel } from '@hieno/angular/status-label'
import { HnHeading } from '@hieno/angular/typography'
import { CurrentTenant } from '@property/tenancy'
import { KIND_NAMES } from './building-kinds'
import { BuildingsApi } from './buildings-api'

/** One building, with its faults and inspections. */
@Component({
  selector: 'property-building-page',
  imports: [
    DatePipe,
    HnButton,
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

  protected readonly kindNames = KIND_NAMES
  protected readonly canUpdate = this.current.can('building.update')
  protected readonly canInspect = this.current.can('inspection.perform')

  protected readonly result = this.api.one(() => this.buildingId())
  protected readonly inspections = this.api.inspections(() => this.buildingId())
  protected readonly faults = this.api.faults(() => this.buildingId())

  protected readonly hasDraft = computed(
    () =>
      this.inspections.hasValue() &&
      this.inspections.value().items.some(({ editable }) => editable),
  )
  protected readonly isStarting = signal(false)
  protected readonly hasFailed = signal(false)

  protected async start() {
    if (this.isStarting()) return

    this.isStarting.set(true)
    this.hasFailed.set(false)
    try {
      const { id } = await this.api.startInspection(this.buildingId())
      // People can go to another page or company in the meantime. Do not pull them back.
      if (this.destroyRef.destroyed) return

      await this.router.navigate(this.current.link('inspections', id))
    } catch {
      this.hasFailed.set(true)
    } finally {
      this.isStarting.set(false)
    }
  }
}
