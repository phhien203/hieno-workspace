import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-stepper`. */
export interface HnStepperTexts {
  /** The name of the list of steps, for screen readers. */
  readonly name: string
  /** Where a step is, in the heading and for screen readers. The first step is 1. */
  readonly position: (step: number, count: number) => string
  /** The states, for screen readers. */
  readonly completed: string
  readonly attention: string
  readonly paused: string
}

const ENGLISH: HnStepperTexts = {
  name: 'Steps',
  position: (step, count) => `Step ${step} of ${count}`,
  completed: 'Completed',
  attention: 'Needs attention',
  paused: 'Paused',
}

export const HN_STEPPER_TEXTS = new InjectionToken<() => HnStepperTexts>(
  'HN_STEPPER_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-stepper` in an app, route or component. Texts that are left out
 * stay in English. Pass a function that reads a signal when the language can change while the
 * app runs.
 */
export function hnProvideStepperTexts(
  texts: Partial<HnStepperTexts> | (() => Partial<HnStepperTexts>),
): Provider {
  return hnProvideTexts(HN_STEPPER_TEXTS, ENGLISH, texts)
}
