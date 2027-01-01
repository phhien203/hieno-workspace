import { Component, input } from '@angular/core'
import { HnHeading } from '@hieno/angular/typography'
import { AnswerFields } from './answer-fields'
import type { ChecklistForm } from './checklist-form'

/** All questions that the answers so far ask, by section. */
@Component({
  selector: 'property-checklist-questions',
  imports: [AnswerFields, HnHeading],
  template: `
    @for (section of form().sections(); track section.id) {
      <section [attr.aria-labelledby]="'section-' + section.id">
        <h2 hnHeading size="m" [id]="'section-' + section.id">
          {{ section.title }}
        </h2>
        @for (each of section.items; track each.item.id) {
          <property-answer-fields
            [class.follow-up]="each.item.askWhen"
            [field]="each.field"
            [item]="each.item"
            [allUploads]="form().uploads"
          />
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--hn-spacing-l);
      grid-template-columns: minmax(0, 1fr);
    }

    h2 {
      margin-block-end: var(--hn-spacing-s);
    }

    /* It belongs to the question above it. */
    .follow-up {
      border-block-start: 0;
      border-inline-start: var(--hn-accent-width) solid
        var(--hn-color-action-subtle);
      margin-block-end: var(--hn-spacing-m);
      padding-block: 0;
      padding-inline-start: var(--hn-spacing-s);
    }
  `,
})
export class ChecklistQuestions {
  readonly form = input.required<ChecklistForm>()
}
