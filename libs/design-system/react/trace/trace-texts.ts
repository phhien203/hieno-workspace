'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnTrace`: the states of a step, for screen readers. */
export interface HnTraceTexts {
  readonly pending: string
  readonly running: string
  readonly done: string
  /** People see this one too. */
  readonly error: string
}

/** Replaces built-in texts of every `HnTrace` inside it. */
export const [HnTraceTextsProvider, useTraceTexts] = createTexts<HnTraceTexts>({
  pending: 'Waiting',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
})
