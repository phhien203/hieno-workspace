import { Component, inject, input, viewChild } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading } from '@hieno/angular/typography'
import { CurrentTenant } from '@property/tenancy'
import { ChecklistBuilder } from './checklist-builder'
import { ChecklistsApi } from '../checklists-api'

/** Loads one checklist, and lets people change it. */
@Component({
  selector: 'property-checklist-page',
  imports: [
    ChecklistBuilder,
    HnButton,
    HnEmpty,
    HnEmptyActions,
    HnEmptyHeading,
    HnHeading,
    HnLoadingSpinner,
    HnNotification,
    RouterLink,
  ],
  providers: [ChecklistsApi],
  template: `
    @if (result.hasValue()) {
      <property-checklist-builder [initial]="result.value()" />
    } @else {
      <h1 hnHeading size="l">Checklist</h1>
      @if (result.statusCode() === 404) {
        <div hnEmpty border>
          <h2 hnEmptyHeading>We cannot find this checklist</h2>
          <p>The address may be wrong.</p>
          <div hnEmptyActions>
            <a hnButton [routerLink]="current.link('checklists')"
              >Show all checklists</a
            >
          </div>
        </div>
      } @else if (result.error()) {
        <div role="alert">
          <hn-notification
            label="We could not load the checklist"
            variant="error"
          >
            <p>Check your connection, and try again.</p>
            <button
              hnButton
              size="small"
              type="button"
              (click)="result.reload()"
            >
              Try again
            </button>
          </hn-notification>
        </div>
      } @else {
        <hn-loading-spinner />
      }
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--hn-spacing-m);
      grid-template-columns: minmax(0, 1fr);
    }
  `,
})
export class ChecklistPage {
  protected readonly current = inject(CurrentTenant)
  private readonly builder = viewChild(ChecklistBuilder)

  /** The router sets it from the address. */
  readonly checklistId = input.required<string>()

  protected readonly result = inject(ChecklistsApi).one(() =>
    this.checklistId(),
  )

  canLeave(): boolean | Promise<boolean> {
    return this.builder()?.canLeave() ?? true
  }
}
