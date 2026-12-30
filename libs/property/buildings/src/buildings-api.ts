import { HttpClient, httpResource } from '@angular/common/http'
import { Service, inject } from '@angular/core'
import type {
  Building,
  BuildingInput,
  BuildingPage,
  BuildingSort,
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

  update(id: string, building: BuildingInput): Promise<Building> {
    return firstValueFrom(this.http.put<Building>(this.urlOf(id), building))
  }

  private urlOf(id: string): string {
    return this.current.apiUrl(`buildings/${encodeURIComponent(id)}`)
  }
}
