import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-pagination`. */
export interface HnPaginationTexts {
  /** The name of the navigation, for screen readers. */
  readonly name: string
  readonly previous: string
  readonly next: string
  /** The name of the link or button of a page, for screen readers. */
  readonly page: (page: number) => string
  /** What screen readers say after people went to another page. */
  readonly opened: (page: number) => string
}

const ENGLISH: HnPaginationTexts = {
  name: 'Pagination',
  previous: 'Previous',
  next: 'Next',
  page: (page) => `Page ${page}`,
  opened: (page) => `Page ${page} is open`,
}

export const HN_PAGINATION_TEXTS = new InjectionToken<() => HnPaginationTexts>(
  'HN_PAGINATION_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-pagination` in an app, route or component. Texts that are left out
 * stay in English. Pass a function that reads a signal when the language can change while the
 * app runs.
 */
export function hnProvidePaginationTexts(
  texts: Partial<HnPaginationTexts> | (() => Partial<HnPaginationTexts>),
): Provider {
  return hnProvideTexts(HN_PAGINATION_TEXTS, ENGLISH, texts)
}
