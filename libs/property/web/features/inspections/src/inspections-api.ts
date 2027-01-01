import { HttpClient, httpResource } from '@angular/common/http'
import { Service, inject } from '@angular/core'
import type {
  AnswerUpdate,
  Inspection,
  InspectionPage,
  InspectionStatus,
} from '@property/api-contract'
import { valuesOf } from '@property/checklist-form'
import { CurrentTenant } from '@property/tenancy'
import { firstValueFrom, map } from 'rxjs'
import type { Save } from './editor/autosave'

export interface InspectionQuery {
  readonly status: InspectionStatus | ''
  readonly page: number
}

/** The inspections of the current company. A page provides it. */
@Service({ autoProvided: false })
export class InspectionsApi {
  private readonly http = inject(HttpClient)
  private readonly current = inject(CurrentTenant)

  /** Call it in an injection context. */
  list(query: () => InspectionQuery) {
    return httpResource<InspectionPage>(() => {
      const { status, page } = query()
      const params: Record<string, string | number> = { page }
      if (status) params['status'] = status
      return { url: this.current.apiUrl('inspections'), params }
    })
  }

  /** Call it in an injection context. */
  one(id: () => string) {
    return httpResource<Inspection>(() => this.urlOf(id()))
  }

  /** Gives the new version. */
  saveAnswer(id: string, { answer, saveId }: Save, version: number) {
    const { itemId, note, photoIds } = answer
    const update: AnswerUpdate = {
      values: valuesOf(answer),
      note,
      photoIds: [...photoIds],
      version,
      saveId,
    }
    return firstValueFrom(
      this.http
        .put<{ version: number }>(
          `${this.urlOf(id)}/answers/${encodeURIComponent(itemId)}`,
          update,
        )
        .pipe(map((saved) => saved.version)),
    )
  }

  /** Gives the id of the photo. */
  addPhoto(id: string, photo: Blob): Promise<string> {
    return firstValueFrom(
      this.http
        .post<{ id: string }>(`${this.urlOf(id)}/photos`, photo)
        .pipe(map((added) => added.id)),
    )
  }

  submit(id: string, version: number): Promise<Inspection> {
    return firstValueFrom(
      this.http.post<Inspection>(`${this.urlOf(id)}/submission`, { version }),
    )
  }

  photoUrl(photoId: string): string {
    return this.current.apiUrl(`photos/${encodeURIComponent(photoId)}`)
  }

  private urlOf(id: string): string {
    return this.current.apiUrl(`inspections/${encodeURIComponent(id)}`)
  }
}
