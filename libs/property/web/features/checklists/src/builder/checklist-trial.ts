import {
  Component,
  type OnDestroy,
  Service,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core'
import { HnField, HnLabel } from '@hieno/angular/field'
import {
  HnNativeSelect,
  HnNativeSelectControl,
} from '@hieno/angular/native-select'
import type { BuildingKind, ChecklistSection } from '@property/api-contract'
import {
  ChecklistQuestions,
  PhotoStore,
  checklistForm,
  toDrafts,
} from '@property/checklist-form'
import { KIND_NAMES, sectionsFor } from '@property/checklist-rules'

/** Keeps photos only until people stop trying. */
@Service({ autoProvided: false })
class TrialPhotos implements PhotoStore, OnDestroy {
  private readonly urls: string[] = []

  async addPhoto(photo: Blob): Promise<string> {
    const url = URL.createObjectURL(photo)
    this.urls.push(url)
    return url
  }

  photoUrl(id: string): string {
    return id
  }

  ngOnDestroy() {
    for (const url of this.urls) URL.revokeObjectURL(url)
  }
}

/** The questions for one type of building. The sections do not change while it exists. */
@Component({
  selector: 'property-trial-questions',
  imports: [ChecklistQuestions],
  providers: [{ provide: PhotoStore, useClass: TrialPhotos }],
  template: `
    <p class="counts" role="status">
      {{ form.counts().answeredCount }} of {{ form.counts().itemCount }}
      answered,
      {{ form.counts().faultCount }}
      {{ form.counts().faultCount === 1 ? 'fault' : 'faults' }}
    </p>
    <property-checklist-questions [form]="form" />
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--hn-spacing-m);
      grid-template-columns: minmax(0, 1fr);
    }

    .counts {
      background-color: var(--hn-color-surface);
      border-block-end: var(--hn-divider-width) solid var(--hn-color-divider);
      margin: 0;
      padding-block: var(--hn-spacing-xs);
    }
  `,
})
class TrialQuestions {
  readonly sections = input.required<readonly ChecklistSection[]>()

  private readonly answers = linkedSignal(() => toDrafts(this.sections(), []))
  protected readonly form = checklistForm(() => this.sections(), this.answers)
}

/** The form that inspectors get, with this draft. Nothing is saved. */
@Component({
  selector: 'property-checklist-trial',
  imports: [
    HnField,
    HnLabel,
    HnNativeSelect,
    HnNativeSelectControl,
    TrialQuestions,
  ],
  template: `
    <hn-field class="kind">
      <label hnLabel>Type of building</label>
      <hn-native-select>
        <select hnNativeSelectControl (change)="choose($event)">
          @for (each of kinds; track each[0]) {
            <option [selected]="each[0] === kind()" [value]="each[0]">
              {{ each[1] }}
            </option>
          }
        </select>
      </hn-native-select>
    </hn-field>
    <!-- Another type of building has other questions, and gets a new form. -->
    @for (sections of [shown()]; track sections) {
      <property-trial-questions [sections]="sections" />
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--hn-spacing-m);
      grid-template-columns: minmax(0, 1fr);
      max-inline-size: 44rem;
    }

    .kind {
      max-inline-size: 18rem;
    }
  `,
})
export class ChecklistTrial {
  readonly sections = input.required<readonly ChecklistSection[]>()

  protected readonly kinds = Object.entries(KIND_NAMES)
  protected readonly kind = signal<BuildingKind>('residential')
  protected readonly shown = computed(() =>
    sectionsFor(this.sections(), this.kind()),
  )

  protected choose(event: Event) {
    this.kind.set((event.target as HTMLSelectElement).value as BuildingKind)
  }
}
