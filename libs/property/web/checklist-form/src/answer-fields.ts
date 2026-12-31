import {
  Component,
  type WritableSignal,
  computed,
  inject,
  input,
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
import { HnInput } from '@hieno/angular/input'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { HnTextarea } from '@hieno/angular/textarea'
import type { ChecklistItem } from '@property/api-contract'
import { answersOf, isFault } from '@property/checklist-rules'
import { type AnswerDraft, valuesOf } from './answer-draft'
import { PhotoStore } from './photo-store'
import { SeveralAnswers } from './several-answers'
import { shrinkPhoto } from './shrink-photo'

const MAX_PHOTOS = 3

/** One question: the answer, and a note and photos when they are needed. */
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
    HnInput,
    HnLabel,
    HnLegend,
    HnRadioButton,
    HnSelectionGroup,
    HnTextarea,
    SeveralAnswers,
  ],
  templateUrl: './answer-fields.html',
  styleUrl: './answer-fields.css',
})
export class AnswerFields {
  private readonly photoStore = inject(PhotoStore)

  readonly item = input.required<ChecklistItem>()
  readonly field = input.required<FieldTree<AnswerDraft>>()
  /** The uploads of the whole form. */
  readonly allUploads = input.required<WritableSignal<number>>()

  protected readonly question = computed(() => this.item().question)
  protected readonly results = computed(() => answersOf(this.item()))
  protected readonly maxPhotos = MAX_PHOTOS
  protected readonly answer = computed(() => this.field()().value())
  protected readonly photos = computed(() =>
    this.answer().photoIds.map((id) => ({
      id,
      url: this.photoStore.photoUrl(id),
    })),
  )
  private readonly isOpened = signal(false)
  protected readonly isAnswered = computed(
    () => valuesOf(this.answer()).length > 0,
  )
  protected readonly isFault = computed(() =>
    isFault(this.item(), valuesOf(this.answer())),
  )
  protected readonly hasDetails = computed(() => {
    const { note, photoIds } = this.answer()
    return (
      this.isOpened() || this.isFault() || note !== '' || photoIds.length > 0
    )
  })

  /** The help, and the values that are no fault. */
  protected readonly help = computed(() => {
    const { type, help, unit, min, max } = this.item()
    if (type !== 'number' || (min === null && max === null)) return help

    const range =
      min === null
        ? `at most ${max}`
        : max === null
          ? `at least ${min}`
          : `${min} to ${max}`
    return `Normal: ${range} ${unit}`.trim() + `. ${help}`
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
    const allUploads = this.allUploads()
    this.uploads.update((count) => count + 1)
    allUploads.update((count) => count + 1)
    try {
      const photo = await shrinkPhoto(file)
      const id = await this.photoStore.addPhoto(photo)
      // The question can be gone by now. Its answer stays, for when it comes back.
      this.setPhotos([...this.answer().photoIds, id].slice(0, MAX_PHOTOS))
    } catch {
      this.photoProblem.set(`We could not add ${file.name}. Try again.`)
    } finally {
      this.uploads.update((count) => count - 1)
      allUploads.update((count) => count - 1)
    }
  }

  private setPhotos(photoIds: readonly string[]) {
    this.field()().value.update((answer) => ({ ...answer, photoIds }))
  }
}
