import { HttpClient, httpResource } from '@angular/common/http'
import { Service, inject } from '@angular/core'
import type {
  Building,
  BuildingInput,
  BuildingPage,
  BuildingSort,
  BuildingUpdate,
  ChecklistChoice,
  Fault,
  Inspection,
  InspectionPage,
  SortOrder,
} from '@property/api-contract'
import { CurrentTenant } from '@property/tenancy'
import { firstValueFrom } from 'rxjs'

export interface BuildingQuery {
  readonly search: string
  readonly sort: BuildingSort
  readonly order: SortOrder
  readonly page: number
}

/** The buildings of the current company. A page provides it, so its requests end with the page. */
@Service({ autoProvided: false })
export class BuildingsApi {
  private readonly http = inject(HttpClient)
  private readonly current = inject(CurrentTenant)

  /** Call it in an injection context. */
  list(query: () => BuildingQuery) {
    return httpResource<BuildingPage>(() => ({
      url: this.current.apiUrl('buildings'),
      params: { ...query() },
    }))
  }

  /** Call it in an injection context. */
  one(id: () => string) {
    return httpResource<Building>(() => this.urlOf(id()))
  }

  create(building: BuildingInput): Promise<Building> {
    return firstValueFrom(
      this.http.post<Building>(this.current.apiUrl('buildings'), building),
    )
  }

  update(id: string, building: BuildingUpdate): Promise<Building> {
    return firstValueFrom(this.http.put<Building>(this.urlOf(id), building))
  }

  /** The newest inspections of a building. Call it in an injection context. */
  inspections(buildingId: () => string | undefined) {
    return httpResource<InspectionPage>(() => {
      const id = buildingId()
      return id === undefined
        ? undefined
        : {
            url: this.current.apiUrl('inspections'),
            params: { buildingId: id },
          }
    })
  }

  /** Call it in an injection context. */
  faults(buildingId: () => string | undefined) {
    return httpResource<Fault[]>(() => {
      const id = buildingId()
      return id === undefined ? undefined : `${this.urlOf(id)}/faults`
    })
  }

  /** The checklists that people can use in this building. */
  checklistChoices(buildingId: string): Promise<ChecklistChoice[]> {
    return firstValueFrom(
      this.http.get<ChecklistChoice[]>(`${this.urlOf(buildingId)}/checklists`),
    )
  }

  /** Starts an inspection, or gives the draft that this person has. */
  startInspection(
    buildingId: string,
    checklistId: string,
  ): Promise<Inspection> {
    return firstValueFrom(
      this.http.post<Inspection>(this.current.apiUrl('inspections'), {
        buildingId,
        checklistId,
      }),
    )
  }

  photoUrl(photoId: string): string {
    return this.current.apiUrl(`photos/${encodeURIComponent(photoId)}`)
  }

  private urlOf(id: string): string {
    return this.current.apiUrl(`buildings/${encodeURIComponent(id)}`)
  }
}
