import { HttpClient, httpResource } from '@angular/common/http'
import { Service, inject } from '@angular/core'
import type {
  Checklist,
  ChecklistSummary,
  ChecklistUpdate,
} from '@property/api-contract'
import { CurrentTenant } from '@property/tenancy'
import { firstValueFrom } from 'rxjs'

/** The checklists of the current company. A page provides it. */
@Service({ autoProvided: false })
export class ChecklistsApi {
  private readonly http = inject(HttpClient)
  private readonly current = inject(CurrentTenant)

  /** Call it in an injection context. */
  list() {
    return httpResource<ChecklistSummary[]>(() =>
      this.current.apiUrl('checklists'),
    )
  }

  /** Call it in an injection context. */
  one(id: () => string) {
    return httpResource<Checklist>(() => this.urlOf(id()))
  }

  create(name: string, copyOf: string | null): Promise<Checklist> {
    return firstValueFrom(
      this.http.post<Checklist>(this.current.apiUrl('checklists'), {
        name,
        copyOf,
      }),
    )
  }

  save(id: string, update: ChecklistUpdate): Promise<Checklist> {
    return firstValueFrom(this.http.put<Checklist>(this.urlOf(id), update))
  }

  publish(id: string, version: number): Promise<Checklist> {
    return firstValueFrom(
      this.http.post<Checklist>(`${this.urlOf(id)}/publication`, { version }),
    )
  }

  private urlOf(id: string): string {
    return this.current.apiUrl(`checklists/${encodeURIComponent(id)}`)
  }
}
