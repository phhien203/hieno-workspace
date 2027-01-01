import {
  Component,
  DestroyRef,
  type OnInit,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
} from '@angular/core'
import { submit } from '@angular/forms/signals'
import { HnButton } from '@hieno/angular/button'
import { HnDialog, HnDialogActions } from '@hieno/angular/dialog'
import { HnNotification } from '@hieno/angular/notification'
import { HnProgress } from '@hieno/angular/progress'
import type { Inspection } from '@property/api-contract'
import {
  ChecklistQuestions,
  PhotoStore,
  checklistForm,
  toDrafts,
} from '@property/checklist-form'
import { Autosave } from './autosave'
import { InspectionsApi } from '../inspections-api'

/** The checklist of a draft. It saves each answer while people work. */
@Component({
  selector: 'property-inspection-editor',
  imports: [
    ChecklistQuestions,
    HnButton,
    HnDialog,
    HnDialogActions,
    HnNotification,
    HnProgress,
  ],
  templateUrl: './inspection-editor.html',
  styleUrl: './inspection-editor.css',
  providers: [
    { provide: PhotoStore, useExisting: forwardRef(() => InspectionEditor) },
  ],
  host: { '(window:beforeunload)': 'warn($event)' },
})
export class InspectionEditor implements OnInit, PhotoStore {
  private readonly api = inject(InspectionsApi)

  /** It does not change. The page makes a new editor for another version. */
  readonly inspection = input.required<Inspection>()
  readonly submitted = output<Inspection>()
  /** People want the version that somebody else saved. */
  readonly reload = output<void>()

  private readonly answers = linkedSignal(() =>
    toDrafts(this.inspection().sections, this.inspection().answers),
  )
  protected readonly checklist = checklistForm(
    () => this.inspection().sections,
    this.answers,
  )
  protected readonly counts = this.checklist.counts

  private readonly autosave = signal<Autosave | undefined>(undefined)
  protected readonly saveState = computed(
    () => this.autosave()?.state() ?? 'saved',
  )
  private readonly uploads = this.checklist.uploads
  protected readonly hasUnsaved = computed(
    () => this.uploads() > 0 || !!this.autosave()?.hasUnsaved(),
  )

  protected readonly isConfirming = signal(false)
  protected readonly isSubmitting = signal(false)
  protected readonly submitProblem = signal('')
  protected readonly isLeaving = signal(false)
  private answerLeaving: ((canLeave: boolean) => void) | undefined

  constructor() {
    effect(() => {
      this.answers()
      untracked(() => this.autosave()?.changed())
    })
    inject(DestroyRef).onDestroy(() => {
      this.autosave()?.stop()
      this.answerLeaving?.(true)
    })
  }

  ngOnInit() {
    const { id, version } = this.inspection()
    this.autosave.set(
      new Autosave(this.answers, version, (save, lastVersion) =>
        this.api.saveAnswer(id, save, lastVersion),
      ),
    )
  }

  addPhoto(photo: Blob): Promise<string> {
    return this.api.addPhoto(this.inspection().id, photo)
  }

  photoUrl(id: string): string {
    return this.api.photoUrl(id)
  }

  /** Whether the router can go to another page. It saves first, and asks when that fails. */
  async canLeave(): Promise<boolean> {
    if (this.uploads() === 0 && (await this.autosave()?.flush())) return true

    this.answerLeaving?.(false)
    this.isLeaving.set(true)
    return new Promise((resolve) => (this.answerLeaving = resolve))
  }

  protected leave(canLeave: boolean) {
    this.isLeaving.set(false)
    this.answerLeaving?.(canLeave)
    this.answerLeaving = undefined
  }

  protected warn(event: BeforeUnloadEvent) {
    if (this.hasUnsaved()) event.preventDefault()
  }

  protected saveNow() {
    void this.autosave()?.flush()
  }

  protected async check(event: Event) {
    event.preventDefault()
    this.submitProblem.set('')
    await submit(this.checklist.fields, async () => this.isConfirming.set(true))
    this.checklist.fields().errorSummary()[0]?.fieldTree().focusBoundControl()
  }

  protected async send() {
    if (this.isSubmitting()) return

    this.isConfirming.set(false)
    if (this.uploads() > 0) {
      this.submitProblem.set('Wait until your photos are added.')
      return
    }

    this.isSubmitting.set(true)
    try {
      const autosave = this.autosave()
      if (!autosave || !(await autosave.flush())) throw new Error('Not saved')

      const { id } = this.inspection()
      this.submitted.emit(await this.api.submit(id, autosave.version))
    } catch {
      this.submitProblem.set('Your answers are still here. Try again.')
    } finally {
      this.isSubmitting.set(false)
    }
  }
}
