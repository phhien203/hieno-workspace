import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-trace`. */
export interface HnTraceTexts {
  /** The states of a step, for screen readers. */
  readonly pending: string
  readonly running: string
  readonly done: string
  readonly error: string
}

const ENGLISH: HnTraceTexts = {
  pending: 'Waiting',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
}

export const HN_TRACE_TEXTS = new InjectionToken<() => HnTraceTexts>(
  'HN_TRACE_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-trace` in an app, route or component. Texts that are left
 * out stay in English. Pass a function that reads a signal when the language can change while
 * the app runs.
 */
export function hnProvideTraceTexts(
  texts: Partial<HnTraceTexts> | (() => Partial<HnTraceTexts>),
): Provider {
  return hnProvideTexts(HN_TRACE_TEXTS, ENGLISH, texts)
}
