import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-carousel`. */
export interface HnCarouselTexts {
  /** What screen readers call the component. */
  readonly carousel: string
  /** What screen readers call a slide. */
  readonly slide: string
  readonly previous: string
  readonly next: string
  /** Which slides people see. The first slide is 1. One slide has the same first and last. */
  readonly position: (first: number, last: number, count: number) => string
}

const ENGLISH: HnCarouselTexts = {
  carousel: 'carousel',
  slide: 'slide',
  previous: 'Previous',
  next: 'Next',
  position: (first, last, count) =>
    first === last ? `${first} of ${count}` : `${first} to ${last} of ${count}`,
}

export const HN_CAROUSEL_TEXTS = new InjectionToken<() => HnCarouselTexts>(
  'HN_CAROUSEL_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-carousel` in an app, route or component. Texts that are left
 * out stay in English. Pass a function that reads a signal when the language can change while
 * the app runs.
 */
export function hnProvideCarouselTexts(
  texts: Partial<HnCarouselTexts> | (() => Partial<HnCarouselTexts>),
): Provider {
  return hnProvideTexts(HN_CAROUSEL_TEXTS, ENGLISH, texts)
}
