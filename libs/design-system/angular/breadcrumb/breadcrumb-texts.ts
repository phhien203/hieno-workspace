import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hnBreadcrumb`. */
export interface HnBreadcrumbTexts {
  /** The name of the navigation, for screen readers. */
  readonly name: string
}

const ENGLISH: HnBreadcrumbTexts = {
  name: 'Breadcrumb',
}

export const HN_BREADCRUMB_TEXTS = new InjectionToken<() => HnBreadcrumbTexts>(
  'HN_BREADCRUMB_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every breadcrumb in an app, route or component. Texts that are left out
 * stay in English. Pass a function that reads a signal when the language can change while the
 * app runs.
 */
export function hnProvideBreadcrumbTexts(
  texts: Partial<HnBreadcrumbTexts> | (() => Partial<HnBreadcrumbTexts>),
): Provider {
  return hnProvideTexts(HN_BREADCRUMB_TEXTS, ENGLISH, texts)
}
