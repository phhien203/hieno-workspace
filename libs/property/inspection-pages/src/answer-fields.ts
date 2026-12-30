import {
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core'
import { type FieldTree, FormField } from '@angular/forms/signals'
import { HnButton } from '@hieno/angular/button'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import { HnFile, HnFileInput } from '@hieno/angular/file-input'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { HnTextarea } from '@hieno/angular/textarea'
import type { AnswerDraft } from './autosave'
import { InspectionsApi } from './inspections-api'
import { RESULT_NAMES } from './result-names'
import { shrinkPhoto } from './shrink-photo'

const MAX_PHOTOS = 3

/** One item of the checklist: the answer, and a note and photos when they are needed. */
@Component({
  selector: 'property-answer-fields',
  imports: [
    FormField,
    HnButton,
    HnField,
    HnFieldError,
    HnFile,
    HnFileInput,
    HnHelperText,
    HnLabel,
    HnLegend,
    HnRadioButton,
    HnSelectionGroup,
    HnTextarea,
  ],
  templateUrl: './answer-fields.html',
  styleUrl: './answer-fields.css',
})
export class AnswerFields {
  private readonly api = inject(InspectionsApi)
  private readonly destroyRef = inject(DestroyRef)

  readonly inspectionId = input.required<string>()
  readonly question = input.required<string>()
  readonly field = input.required<FieldTree<AnswerDraft>>()
  /** Emits 1 when an upload starts, and -1 when it ends. */
  readonly uploading = output<1 | -1>()

  protected readonly results = Object.entries(RESULT_NAMES)
  protected readonly maxPhotos = MAX_PHOTOS
  protected readonly answer = computed(() => this.field()().value())
  protected readonly photos = computed(() =>
    this.answer().photoIds.map((id) => ({ id, url: this.api.photoUrl(id) })),
  )
  private readonly isOpened = signal(false)
  protected readonly hasDetails = computed(() => {
    const { result, note, photoIds } = this.answer()
    return (
      this.isOpened() || result === 'fail' || note !== '' || photoIds.length > 0
    )
  })

  protected readonly files = signal<File[]>([])
  protected readonly uploads = signal(0)
  protected readonly photoProblem = signal('')

  protected open() {
    this.isOpened.set(true)
  }

  protected async addPhotos(files: File[]) {
    if (files.length === 0) return

    const room = MAX_PHOTOS - this.answer().photoIds.length - this.uploads()
    this.files.set([])
    this.photoProblem.set(
      files.length > room ? `You can add ${MAX_PHOTOS} photos at most.` : '',
    )
    await Promise.all(files.slice(0, room).map((file) => this.addPhoto(file)))
  }

  protected removePhoto(id: string) {
    this.setPhotos(this.answer().photoIds.filter((each) => each !== id))
  }

  private async addPhoto(file: File) {
    this.uploads.update((count) => count + 1)
    this.uploading.emit(1)
    try {
      const photo = await shrinkPhoto(file)
      const id = await this.api.addPhoto(this.inspectionId(), photo)
      if (this.destroyRef.destroyed) return

      this.setPhotos([...this.answer().photoIds, id])
    } catch {
      this.photoProblem.set(`We could not add ${file.name}. Try again.`)
    } finally {
      this.uploads.update((count) => count - 1)
      if (!this.destroyRef.destroyed) this.uploading.emit(-1)
    }
  }

  private setPhotos(photoIds: readonly string[]) {
    this.field()().value.update((answer) => ({ ...answer, photoIds }))
  }
}
