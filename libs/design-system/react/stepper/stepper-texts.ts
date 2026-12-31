'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnStepper`. */
export interface HnStepperTexts {
  /** The name of the list of steps, for screen readers. */
  readonly name: string
  /** Where a step is, in the heading and for screen readers. The first step is 1. */
  readonly position: (step: number, count: number) => string
  /** The state of a completed step, for screen readers. */
  readonly completed: string
  /** The state of a step that needs attention, for screen readers. */
  readonly attention: string
  /** The state of a paused step, for screen readers. */
  readonly paused: string
}

/** Replaces built-in texts of every `HnStepper` inside it. */
export const [HnStepperTextsProvider, useStepperTexts] =
  createTexts<HnStepperTexts>({
    name: 'Steps',
    position: (step, count) => `Step ${step} of ${count}`,
    completed: 'Completed',
    attention: 'Needs attention',
    paused: 'Paused',
  })
