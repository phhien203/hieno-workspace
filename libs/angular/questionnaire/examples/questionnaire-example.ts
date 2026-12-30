import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { FormField, email, form, required } from '@angular/forms/signals'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnQuestion, HnQuestionnaire } from '@hieno/angular/questionnaire'
import { HnRadioButton } from '@hieno/angular/radio-button'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { HnTextarea } from '@hieno/angular/textarea'

@Component({
  selector: 'app-questionnaire-example',
  imports: [
    FormField,
    HnField,
    HnFieldError,
    HnHelperText,
    HnInput,
    HnLabel,
    HnLegend,
    HnQuestion,
    HnQuestionnaire,
    HnRadioButton,
    HnSelectionGroup,
    HnTextarea,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isSent()) {
      <p role="status">Thank you!</p>
    } @else {
      <hn-questionnaire (finished)="isSent.set(true)">
        <hn-question [control]="answers.visit">
          <fieldset hnSelectionGroup required [control]="answers.visit">
            <legend hnLegend>How do you usually visit us?</legend>
            <hn-field>
              <input
                type="radio"
                hnRadioButton
                value="library"
                [formField]="answers.visit"
              />
              <label hnLabel>At the library</label>
            </hn-field>
            <hn-field>
              <input
                type="radio"
                hnRadioButton
                value="online"
                [formField]="answers.visit"
              />
              <label hnLabel>At home, online</label>
            </hn-field>
            <hn-field-error />
          </fieldset>
        </hn-question>

        <hn-question
          optional
          [control]="answers.wish"
          (skipped)="answers.wish().value.set('')"
        >
          <hn-field>
            <label hnLabel>What can we do better?</label>
            <textarea hnTextarea [formField]="answers.wish"></textarea>
          </hn-field>
        </hn-question>

        <hn-question [control]="answers.email">
          <hn-field>
            <label hnLabel>Email</label>
            <input hnInput type="email" [formField]="answers.email" />
            <hn-field-error />
            <hn-helper-text>We send you the results.</hn-helper-text>
          </hn-field>
        </hn-question>
      </hn-questionnaire>
    }
  `,
})
export class QuestionnaireExample {
  protected readonly isSent = signal(false)
  protected readonly answers = form(
    signal({ visit: '', wish: '', email: '' }),
    (path) => {
      required(path.visit, { message: 'Choose how you visit us' })
      required(path.email, { message: 'Fill in your email address' })
      email(path.email, { message: 'Write an address such as ada@example.com' })
    },
  )
}
