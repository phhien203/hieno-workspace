import { Component, inject, input, signal, viewChild } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnLink } from '@hieno/angular/link'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading } from '@hieno/angular/typography'
import type { Inspection } from '@property/api-contract'
import { CurrentTenant } from '@property/tenancy'
import { InspectionEditor } from './inspection-editor'
import { InspectionSummaryView } from './inspection-summary'
import { InspectionsApi } from '../inspections-api'

/** One inspection: the checklist while this person can change it, and a summary otherwise. */
@Component({
  selector: 'property-inspection-page',
  imports: [
    HnButton,
    HnEmpty,
    HnEmptyActions,
    HnEmptyHeading,
    HnHeading,
    HnLink,
    HnLoadingSpinner,
    HnNotification,
    InspectionEditor,
    InspectionSummaryView,
    RouterLink,
  ],
  providers: [InspectionsApi],
  template: `
    @if (result.hasValue()) {
      <!-- A new version is a new object, and gets a new editor. -->
      @for (inspection of [result.value()]; track inspection) {
        <div>
          <h1 hnHeading size="l">
            Inspection of {{ inspection.building.name }}
          </h1>
          <a
            hnLink
            [routerLink]="current.link('buildings', inspection.building.id)"
            [visited]="false"
            >Go to the building</a
          >
        </div>
        <div role="status">
          @if (isJustSubmitted()) {
            <hn-notification label="Inspection submitted" variant="success">
              {{
                inspection.faultCount === 0
                  ? 'You found no faults.'
                  : 'The faults are now on the page of the building.'
              }}
            </hn-notification>
          }
        </div>
        @if (inspection.editable) {
          <property-inspection-editor
            [inspection]="inspection"
            (reload)="result.reload()"
            (submitted)="show($event)"
          />
        } @else {
          @if (inspection.submittedAt) {
            <a hnButton class="report" routerLink="report" variant="secondary"
              >Open the report</a
            >
          }
          <property-inspection-summary [inspection]="inspection" />
        }
      }
    } @else if (result.statusCode() === 404) {
      <h1 hnHeading size="l">Inspection</h1>
      <div hnEmpty border>
        <h2 hnEmptyHeading>We cannot find this inspection</h2>
        <p>The address may be wrong.</p>
        <div hnEmptyActions>
          <a hnButton [routerLink]="current.link('inspections')"
            >Show all inspections</a
          >
        </div>
      </div>
    } @else if (result.error()) {
      <h1 hnHeading size="l">Inspection</h1>
      <div role="alert">
        <hn-notification
          label="We could not load the inspection"
          variant="error"
        >
          <p>Check your connection, and try again.</p>
          <button hnButton size="small" type="button" (click)="result.reload()">
            Try again
          </button>
        </hn-notification>
      </div>
    } @else {
      <h1 hnHeading size="l">Inspection</h1>
      <hn-loading-spinner />
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--hn-spacing-m);
      grid-template-columns: minmax(0, 1fr);
    }

    .report {
      justify-self: start;
    }
  `,
})
export class InspectionPage {
  protected readonly current = inject(CurrentTenant)
  private readonly editor = viewChild(InspectionEditor)

  /** The router sets it from the address. */
  readonly inspectionId = input.required<string>()

  protected readonly result = inject(InspectionsApi).one(() =>
    this.inspectionId(),
  )
  protected readonly isJustSubmitted = signal(false)

  canLeave(): boolean | Promise<boolean> {
    return this.editor()?.canLeave() ?? true
  }

  protected show(submitted: Inspection) {
    this.isJustSubmitted.set(true)
    this.result.value.set(submitted)
    document.querySelector<HTMLElement>('main')?.focus()
    window.scrollTo(0, 0)
  }
}
