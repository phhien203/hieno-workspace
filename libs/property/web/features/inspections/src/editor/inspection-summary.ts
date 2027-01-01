import { DatePipe } from '@angular/common'
import { Component, computed, inject, input } from '@angular/core'
import {
  HnStatusLabel,
  type HnStatusLabelVariant,
} from '@hieno/angular/status-label'
import { HnHeading } from '@hieno/angular/typography'
import type { Inspection } from '@property/api-contract'
import { SeverityLabel } from '@property/checklist-form'
import {
  formatAnswer,
  isFault,
  visibleSections,
} from '@property/checklist-rules'
import { InspectionsApi } from '../inspections-api'

/** An inspection that this person can only read. */
@Component({
  selector: 'property-inspection-summary',
  imports: [DatePipe, HnHeading, HnStatusLabel, SeverityLabel],
  template: `
    <dl>
      <div>
        <dt>Checklist</dt>
        <dd>
          {{ inspection().checklist.name }}, version
          {{ inspection().checklist.number }}
        </dd>
      </div>
      <div>
        <dt>Inspector</dt>
        <dd>{{ inspection().inspectorName }}</dd>
      </div>
      @if (inspection().submittedAt; as submittedAt) {
        <div>
          <dt>Submitted</dt>
          <dd>{{ submittedAt | date: 'd MMM y, HH:mm' }}</dd>
        </div>
        <div>
          <dt>Faults</dt>
          <dd>{{ inspection().faultCount }}</dd>
        </div>
      } @else {
        <div>
          <dt>Started</dt>
          <dd>{{ inspection().startedAt | date: 'd MMM y, HH:mm' }}</dd>
        </div>
        <div>
          <dt>Progress</dt>
          <dd>
            {{ inspection().answeredCount }} of {{ inspection().itemCount }}
            answered
          </dd>
        </div>
      }
    </dl>

    @for (section of sections(); track section.id) {
      <section [attr.aria-labelledby]="'section-' + section.id">
        <h2 hnHeading size="m" [id]="'section-' + section.id">
          {{ section.title }}
        </h2>
        <ul class="answers">
          @for (item of section.items; track item.id) {
            <li>
              <div class="answer">
                <span>{{ item.question }}</span>
                <span class="result">
                  @if (item.checkVariant; as variant) {
                    <span hnStatusLabel [variant]="variant">{{
                      item.answer
                    }}</span>
                  } @else if (!item.isText) {
                    <span>{{ item.answer }}</span>
                  }
                  @if (item.isFault) {
                    <property-severity-label [severity]="item.severity" />
                  }
                </span>
              </div>
              @if (item.isText) {
                <p class="note">{{ item.answer }}</p>
              }
              @if (item.note) {
                <p class="note">{{ item.note }}</p>
              }
              @if (item.photos.length > 0) {
                <div class="photos">
                  @for (url of item.photos; track url; let index = $index) {
                    <img
                      [alt]="'Photo ' + (index + 1) + ': ' + item.question"
                      [src]="url"
                    />
                  }
                </div>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styleUrl: './inspection-summary.css',
})
export class InspectionSummaryView {
  private readonly api = inject(InspectionsApi)

  readonly inspection = input.required<Inspection>()

  protected readonly sections = computed(() => {
    const { answers, sections } = this.inspection()
    return visibleSections(sections, answers).map(({ id, title, items }) => ({
      id,
      title,
      items: items.map((item) => {
        const answer = answers.find(({ itemId }) => itemId === item.id)
        const values = answer?.values ?? []
        return {
          ...item,
          answer: formatAnswer(item, values) || 'No answer',
          isFault: isFault(item, values),
          isText: item.type === 'text' && values.length > 0,
          checkVariant:
            item.type === 'check' ? variantOf(values[0]) : undefined,
          note: answer?.note ?? '',
          photos: (answer?.photoIds ?? []).map((id) => this.api.photoUrl(id)),
        }
      }),
    }))
  })
}

function variantOf(value: string | undefined): HnStatusLabelVariant {
  if (value === 'pass') return 'success'
  return value === 'fail' ? 'error' : 'neutral'
}
