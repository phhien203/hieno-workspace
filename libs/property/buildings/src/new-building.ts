import { Component, inject } from '@angular/core'
import { HnHeading } from '@hieno/angular/typography'
import type { BuildingInput } from '@property/api-contract'
import { BuildingEditor } from './building-editor'
import { BuildingForm, EMPTY_BUILDING } from './building-form'
import { BuildingsApi } from './buildings-api'

@Component({
  selector: 'property-new-building',
  imports: [BuildingForm, HnHeading],
  providers: [BuildingEditor, BuildingsApi],
  template: `
    <h1 hnHeading size="l">Add building</h1>
    <property-building-form
      [back]="editor.list"
      [initial]="empty"
      [save]="save"
    />
  `,
  styleUrl: './building-page.css',
})
export class NewBuilding {
  private readonly api = inject(BuildingsApi)
  protected readonly editor = inject(BuildingEditor)
  protected readonly empty = EMPTY_BUILDING

  protected readonly save = (building: BuildingInput) =>
    this.editor.leave(this.api.create(building))
}
