'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnPagination`. */
export interface HnPaginationTexts {
  /** The name of the navigation, for screen readers. */
  readonly name: string
  /** The link or button for the previous page. */
  readonly previous: string
  /** The link or button for the next page. */
  readonly next: string
  /** The name of the link or button of a page, for screen readers. */
  readonly page: (page: number) => string
  /** What screen readers say after people went to another page. */
  readonly opened: (page: number) => string
}

/** Replaces built-in texts of every `HnPagination` inside it. */
export const [HnPaginationTextsProvider, usePaginationTexts] =
  createTexts<HnPaginationTexts>({
    name: 'Pagination',
    previous: 'Previous',
    next: 'Next',
    page: (page) => `Page ${page}`,
    opened: (page) => `Page ${page} is open`,
  })
