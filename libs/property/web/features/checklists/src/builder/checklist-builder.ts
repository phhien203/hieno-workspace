import {
  type CdkDragDrop,
  CdkDrag,
  CdkDragHandle,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop'
import { HttpErrorResponse } from '@angular/common/http'
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  type OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnDialog, HnDialogActions } from '@hieno/angular/dialog'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnNotification } from '@hieno/angular/notification'
import { HnHeading } from '@hieno/angular/typography'
import { NgIcon, provideIcons } from '@ng-icons/core'
import {
  lucideGripVertical,
  lucideRedo2,
  lucideTriangleAlert,
  lucideUndo2,
} from '@ng-icons/lucide'
import type {
  Checklist,
  ChecklistItem,
  ChecklistSection,
} from '@property/api-contract'
import {
  KIND_NAMES,
  LIMITS,
  changesBetween,
  findProblems,
  isSame,
} from '@property/checklist-rules'
import { ChecklistTrial } from './checklist-trial'
import { ChecklistsApi } from '../checklists-api'
import {
  duplicateItem,
  insertItem,
  moveItem,
  moveItemBy,
  moveSectionBy,
  newItem,
  newSection,
  removeItem,
  updateItem,
  updateSection,
} from './edits'
import { History } from './history'
import { TYPE_NAMES, nameOf } from './names'
import { type Edit, QuestionPanel } from './question-panel'
import { SectionPanel } from './section-panel'
import { isConflict } from '@property/tenancy'

interface Draft {
  readonly name: string
  readonly sections: readonly ChecklistSection[]
}

/** Changes a checklist: an outline to order it, next to the settings of what is chosen. */
@Component({
  selector: 'property-checklist-builder',
  imports: [
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    CdkDropListGroup,
    ChecklistTrial,
    HnButton,
    HnDialog,
    HnDialogActions,
    HnField,
    HnHeading,
    HnInput,
    HnLabel,
    HnNotification,
    NgIcon,
    QuestionPanel,
    SectionPanel,
  ],
  viewProviders: [
    provideIcons({
      lucideGripVertical,
      lucideRedo2,
      lucideTriangleAlert,
      lucideUndo2,
    }),
  ],
  templateUrl: './checklist-builder.html',
  styleUrl: './checklist-builder.css',
  host: {
    '(focusout)': 'history.endGroup()',
    '(window:beforeunload)': 'warn($event)',
  },
})
export class ChecklistBuilder implements OnInit {
  private readonly api = inject(ChecklistsApi)
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef)
  private readonly injector = inject(Injector)

  /** It does not change while people work. */
  readonly initial = input.required<Checklist>()

  protected readonly history = new History<Draft>({ name: '', sections: [] })
  /** What the backend has. */
  protected readonly saved = signal<Checklist | undefined>(undefined)

  protected readonly draft = this.history.value
  protected readonly hasUnsaved = computed(() =>
    isDifferent(this.draft(), this.saved()),
  )
  protected readonly limits = LIMITS

  /** The id of a section or question. */
  private readonly selectedId = signal('')
  protected readonly section = computed(() =>
    this.draft().sections.find(({ id }) => id === this.selectedId()),
  )
  protected readonly item = computed(() =>
    this.draft()
      .sections.flatMap(({ items }) => items)
      .find(({ id }) => id === this.selectedId()),
  )

  protected readonly problems = computed(() =>
    findProblems(this.draft().sections),
  )
  protected readonly shownProblems = computed(() =>
    this.problems().filter(
      ({ sectionId, itemId }) => (itemId ?? sectionId) === this.selectedId(),
    ),
  )
  protected readonly outline = computed(() => {
    const troubled = new Set(
      this.problems().map(({ sectionId, itemId }) => itemId ?? sectionId),
    )
    return this.draft().sections.map((section) => ({
      id: section.id,
      title: section.title.trim() || 'New section',
      kinds: section.buildingKinds.map((kind) => KIND_NAMES[kind]).join(', '),
      isSelected: section.id === this.selectedId(),
      hasProblem: troubled.has(section.id),
      items: section.items.map((item) => ({
        id: item.id,
        name: nameOf(item),
        type: TYPE_NAMES[item.type],
        hasRule: item.askWhen !== null,
        isSelected: item.id === this.selectedId(),
        hasProblem: troubled.has(item.id),
      })),
    }))
  })
  protected readonly changes = computed(() => {
    const { added, changed, removed, sections, isReordered } = changesBetween(
      this.saved()?.published?.sections ?? [],
      this.draft().sections,
    )
    return {
      groups: [
        { title: 'New', names: added },
        { title: 'Changed', names: changed },
        { title: 'Removed', names: removed },
        { title: 'Sections', names: sections },
      ].filter(({ names }) => names.length > 0),
      isRenamed: this.draft().name.trim() !== this.saved()?.published?.name,
      isReordered,
    }
  })
  protected readonly canPublish = computed(
    () =>
      !this.saved()?.published ||
      isDifferent(this.draft(), this.saved()?.published),
  )

  protected readonly isTrying = signal(false)
  protected readonly isPublishing = signal(false)
  protected readonly isBusy = signal(false)
  protected readonly message = signal('')
  protected readonly problem = signal('')
  protected readonly isLeaving = signal(false)
  private answerLeaving: ((canLeave: boolean) => void) | undefined

  constructor() {
    inject(DestroyRef).onDestroy(() => this.answerLeaving?.(true))
  }

  ngOnInit() {
    const checklist = this.initial()
    // Undo must not go back to before the checklist was there.
    this.history.reset({
      name: checklist.name,
      sections: checklist.sections,
    })
    this.saved.set(checklist)
    this.selectedId.set(
      checklist.sections[0]?.items[0]?.id ?? checklist.sections[0]?.id ?? '',
    )
  }

  /** Whether the router can go to another page. */
  canLeave(): boolean | Promise<boolean> {
    if (!this.hasUnsaved()) return true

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

  // Choosing

  protected select(id: string) {
    this.history.endGroup()
    this.selectedId.set(id)
    this.focus('.panel h2')
  }

  protected toggleTrying() {
    this.isTrying.update((isTrying) => !isTrying)
    if (this.isTrying()) this.focus('#trial-heading')
  }

  protected showFirstProblem() {
    this.isTrying.set(false)
    const [first] = this.problems()
    if (first) this.select(first.itemId ?? first.sectionId)
  }

  // Changing

  protected undo() {
    this.clearMessages()
    this.history.undo()
  }

  protected redo() {
    this.clearMessages()
    this.history.redo()
  }

  protected rename(event: Event) {
    this.clearMessages()
    const name = (event.target as HTMLInputElement).value
    this.history.change({ ...this.draft(), name }, 'name')
  }

  protected addSection() {
    if (this.draft().sections.length >= LIMITS.sections) {
      this.problem.set(
        `A checklist can have ${LIMITS.sections} sections at most.`,
      )
      return
    }
    const section = newSection()
    this.change([...this.draft().sections, section])
    this.selectNew(section.id)
  }

  protected editSection(id: string, { change, group }: Edit<ChecklistSection>) {
    this.change(
      updateSection(this.draft().sections, id, change),
      group && `${id}-${group}`,
    )
  }

  protected moveSection(id: string, step: -1 | 1) {
    this.change(moveSectionBy(this.draft().sections, id, step))
  }

  protected removeSection(id: string) {
    const { sections } = this.draft()
    const index = sections.findIndex((each) => each.id === id)
    const others = sections.filter((each) => each.id !== id)
    this.change(others)
    this.select(others[Math.min(index, others.length - 1)]?.id ?? '')
    this.message.set('Section removed. You can undo this.')
  }

  protected addItem(sectionId: string) {
    if (this.isFull()) return

    const item = newItem()
    this.change(insertItem(this.draft().sections, sectionId, item))
    this.selectNew(item.id)
  }

  protected editItem(id: string, { change, group }: Edit<ChecklistItem>) {
    this.change(
      updateItem(this.draft().sections, id, change),
      group && `${id}-${group}`,
    )
  }

  protected moveItem(id: string, step: -1 | 1) {
    this.change(moveItemBy(this.draft().sections, id, step))
  }

  protected drop({
    item,
    container,
    currentIndex,
  }: CdkDragDrop<string, string, string>) {
    this.change(
      moveItem(this.draft().sections, item.data, container.data, currentIndex),
    )
  }

  protected duplicate(item: ChecklistItem) {
    if (this.isFull()) return

    const { sections, copy } = duplicateItem(this.draft().sections, item)
    this.change(sections)
    this.selectNew(copy.id)
  }

  protected remove(item: ChecklistItem) {
    const section = this.draft().sections.find(({ items }) =>
      items.includes(item),
    )
    const index = section?.items.indexOf(item) ?? 0
    const next = section?.items[index + 1] ?? section?.items[index - 1]
    this.change(removeItem(this.draft().sections, item.id))
    this.select(next?.id ?? section?.id ?? '')
    this.message.set('Question removed. You can undo this.')
  }

  /** Whether no question can be added. Tells people when it is. */
  private isFull(): boolean {
    const { sections } = this.draft()
    const count = sections.flatMap(({ items }) => items).length
    if (count < LIMITS.questions) return false

    this.problem.set(
      `A checklist can have ${LIMITS.questions} questions at most.`,
    )
    return true
  }

  // Saving

  protected async save(): Promise<boolean> {
    if (this.isBusy()) return false

    this.isBusy.set(true)
    this.clearMessages()
    try {
      await this.saveDraft()
      this.tell('Draft saved.')
      return true
    } catch (error) {
      this.problem.set(explain(error))
      return false
    } finally {
      this.isBusy.set(false)
    }
  }

  protected askToPublish() {
    this.clearMessages()
    if (this.draft().sections.length === 0) {
      this.problem.set('Add a section with a question first.')
    } else if (!this.draft().name.trim()) {
      this.problem.set('Give the checklist a name first.')
    } else if (this.problems().length > 0) {
      this.showFirstProblem()
    } else {
      this.isPublishing.set(true)
    }
  }

  protected async publish() {
    if (this.isBusy()) return

    this.isPublishing.set(false)
    this.isBusy.set(true)
    try {
      if (this.hasUnsaved()) await this.saveDraft()
      const { id, version } = this.saved() ?? this.initial()
      const published = await this.api.publish(id, version)
      this.saved.set(published)
      this.tell(`Version ${published.publishedNumber} is published.`)
    } catch (error) {
      this.problem.set(explain(error))
    } finally {
      this.isBusy.set(false)
    }
  }

  private async saveDraft() {
    // People can go on while it is on its way.
    const draft = this.draft()
    // Undo has to stop at what was saved.
    this.history.endGroup()
    const { id, version } = this.saved() ?? this.initial()
    this.saved.set(
      await this.api.save(id, {
        name: draft.name,
        sections: [...draft.sections],
        version,
      }),
    )
  }

  /** People can have typed more while the backend was busy. */
  private tell(message: string) {
    this.message.set(
      this.hasUnsaved() ? `${message} You have newer changes.` : message,
    )
  }

  private clearMessages() {
    this.message.set('')
    this.problem.set('')
  }

  private change(sections: readonly ChecklistSection[], group?: string) {
    if (sections === this.draft().sections) return

    this.clearMessages()
    this.history.change({ ...this.draft(), sections }, group)
  }

  private selectNew(id: string) {
    this.selectedId.set(id)
    this.focus('.panel .first')
  }

  private focus(selector: string) {
    afterNextRender(
      () =>
        this.element.nativeElement
          .querySelector<HTMLElement>(selector)
          ?.focus(),
      { injector: this.injector },
    )
  }
}

/** The backend keeps the name without spaces around it. */
function isDifferent(draft: Draft, other: Draft | null | undefined): boolean {
  return (
    !!other &&
    (draft.name.trim() !== other.name ||
      !isSame(draft.sections, other.sections))
  )
}

function explain(error: unknown): string {
  const status = error instanceof HttpErrorResponse ? error.status : 0
  if (status === 403) return 'You no longer have permission to do this.'
  if (isConflict(error)) {
    return 'Somebody else changed this checklist while you worked. Load this page again to see it. You lose your unsaved changes.'
  }
  if (status === 422) return 'Check the name and the texts, and try again.'
  return 'Your changes are still here. Try again.'
}
