'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnCarousel`. */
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

/** Replaces built-in texts of every `HnCarousel` inside it. */
export const [HnCarouselTextsProvider, useCarouselTexts] =
  createTexts<HnCarouselTexts>({
    carousel: 'carousel',
    slide: 'slide',
    previous: 'Previous',
    next: 'Next',
    position: (first, last, count) =>
      first === last
        ? `${first} of ${count}`
        : `${first} to ${last} of ${count}`,
  })
