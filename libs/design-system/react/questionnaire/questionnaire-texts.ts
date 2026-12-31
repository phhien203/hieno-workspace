'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnQuestionnaire`. */
export interface HnQuestionnaireTexts {
  /** Which question people see. The first question is 1. */
  readonly position: (question: number, count: number) => string
  readonly back: string
  readonly skip: string
  readonly next: string
  /** The button of the last question. */
  readonly send: string
}

/** Replaces built-in texts of every `HnQuestionnaire` inside it. */
export const [HnQuestionnaireTextsProvider, useQuestionnaireTexts] =
  createTexts<HnQuestionnaireTexts>({
    position: (question, count) => `Question ${question} of ${count}`,
    back: 'Back',
    skip: 'Skip',
    next: 'Next',
    send: 'Send',
  })
