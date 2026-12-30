import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-questionnaire`. */
export interface HnQuestionnaireTexts {
  /** Which question people see. The first question is 1. */
  readonly position: (question: number, count: number) => string
  readonly back: string
  readonly skip: string
  readonly next: string
  /** The button of the last question. */
  readonly send: string
}

const ENGLISH: HnQuestionnaireTexts = {
  position: (question, count) => `Question ${question} of ${count}`,
  back: 'Back',
  skip: 'Skip',
  next: 'Next',
  send: 'Send',
}

export const HN_QUESTIONNAIRE_TEXTS = new InjectionToken<
  () => HnQuestionnaireTexts
>('HN_QUESTIONNAIRE_TEXTS', { factory: () => () => ENGLISH })

/**
 * Replaces built-in texts of every `hn-questionnaire` in an app, route or component. Texts that are left
 * out stay in English. Pass a function that reads a signal when the language can change while
 * the app runs.
 */
export function hnProvideQuestionnaireTexts(
  texts: Partial<HnQuestionnaireTexts> | (() => Partial<HnQuestionnaireTexts>),
): Provider {
  return hnProvideTexts(HN_QUESTIONNAIRE_TEXTS, ENGLISH, texts)
}
