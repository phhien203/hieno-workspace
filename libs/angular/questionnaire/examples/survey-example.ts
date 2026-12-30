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
  selector: 'app-survey-example',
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
        <hn-question [control]="survey.visit">
          <fieldset hnSelectionGroup required [control]="survey.visit">
            <legend hnLegend>How do you usually visit us?</legend>
            <hn-field>
              <input
                type="radio"
                hnRadioButton
                value="library"
                [formField]="survey.visit"
              />
              <label hnLabel>At the library</label>
            </hn-field>
            <hn-field>
              <input
                type="radio"
                hnRadioButton
                value="online"
                [formField]="survey.visit"
              />
              <label hnLabel>At home, online</label>
            </hn-field>
            <hn-field-error />
          </fieldset>
        </hn-question>

        <hn-question
          optional
          [control]="survey.wish"
          (skipped)="survey.wish().value.set('')"
        >
          <hn-field>
            <label hnLabel>What can we do better?</label>
            <textarea hnTextarea [formField]="survey.wish"></textarea>
          </hn-field>
        </hn-question>

        <hn-question [control]="survey.email">
          <hn-field>
            <label hnLabel>Email</label>
            <input hnInput type="email" [formField]="survey.email" />
            <hn-field-error />
            <hn-helper-text>We send you the results.</hn-helper-text>
          </hn-field>
        </hn-question>
      </hn-questionnaire>
    }
  `,
})
export class SurveyExample {
  protected readonly isSent = signal(false)
  protected readonly survey = form(
    signal({ visit: '', wish: '', email: '' }),
    (path) => {
      required(path.visit, { message: 'Choose how you visit us' })
      required(path.email, { message: 'Fill in your email address' })
      email(path.email, { message: 'Write an address such as ada@example.com' })
    },
  )
}
