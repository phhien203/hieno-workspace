import { Component, inject, input } from '@angular/core'
import { RouterLink } from '@angular/router'
import { HnButton } from '@hieno/angular/button'
import { HnEmpty, HnEmptyActions, HnEmptyHeading } from '@hieno/angular/empty'
import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading } from '@hieno/angular/typography'
import type { BuildingInput } from '@property/api-contract'
import { BuildingEditor } from './building-editor'
import { BuildingForm } from './building-form'
import { BuildingsApi } from '../buildings-api'

@Component({
  selector: 'property-edit-building',
  imports: [
    BuildingForm,
    HnButton,
    HnEmpty,
    HnEmptyActions,
    HnEmptyHeading,
    HnHeading,
    HnLoadingSpinner,
    HnNotification,
    RouterLink,
  ],
  providers: [BuildingEditor, BuildingsApi],
  template: `
    <h1 hnHeading size="l">Edit building</h1>
    @if (result.hasValue()) {
      <property-building-form
        [back]="editor.list"
        [initial]="result.value()"
        [save]="save"
      />
    } @else if (result.statusCode() === 404) {
      <div hnEmpty border>
        <h2 hnEmptyHeading>We cannot find this building</h2>
        <p>Somebody may have removed it, or the address is wrong.</p>
        <div hnEmptyActions>
          <a hnButton [routerLink]="editor.list">Show all buildings</a>
        </div>
      </div>
    } @else if (result.error()) {
      <div role="alert">
        <hn-notification label="We could not load the building" variant="error">
          <p>Check your connection, and try again.</p>
          <button hnButton size="small" type="button" (click)="result.reload()">
            Try again
          </button>
        </hn-notification>
      </div>
    } @else {
      <hn-loading-spinner />
    }
  `,
  styleUrl: './form-page.css',
})
export class EditBuilding {
  private readonly api = inject(BuildingsApi)
  protected readonly editor = inject(BuildingEditor)

  /** The router sets it from the address. */
  readonly buildingId = input.required<string>()

  protected readonly result = this.api.one(() => this.buildingId())

  protected readonly save = (building: BuildingInput) =>
    this.editor.leave(
      this.api.update(this.buildingId(), {
        ...building,
        version: this.result.value()?.version ?? 0,
      }),
    )
}
