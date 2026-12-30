import { DatePipe } from '@angular/common'
import { Component, computed, inject, input } from '@angular/core'
import {
  HnStatusLabel,
  type HnStatusLabelVariant,
} from '@hieno/angular/status-label'
import { HnHeading } from '@hieno/angular/typography'
import type { AnswerResult, Inspection } from '@property/api-contract'
import { InspectionsApi } from './inspections-api'
import { RESULT_NAMES } from './result-names'

const VARIANTS: Readonly<Record<AnswerResult, HnStatusLabelVariant>> = {
  pass: 'success',
  fail: 'error',
  'not-applicable': 'neutral',
}

/** An inspection that this person can only read. */
@Component({
  selector: 'property-inspection-summary',
  imports: [DatePipe, HnHeading, HnStatusLabel],
  template: `
    <dl>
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
                <span hnStatusLabel [variant]="item.variant">{{
                  item.result
                }}</span>
              </div>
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
    return sections.map(({ id, title, items }) => ({
      id,
      title,
      items: items.map((item) => {
        const answer = answers.find(({ itemId }) => itemId === item.id)
        const result = answer?.result
        return {
          ...item,
          result: result ? RESULT_NAMES[result] : 'Not answered',
          variant: result ? VARIANTS[result] : 'neutral',
          note: answer?.note ?? '',
          photos: (answer?.photoIds ?? []).map((id) => this.api.photoUrl(id)),
        }
      }),
    }))
  })
}
