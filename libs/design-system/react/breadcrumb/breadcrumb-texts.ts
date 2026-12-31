'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnBreadcrumb`. */
export interface HnBreadcrumbTexts {
  /** The name of the navigation, for screen readers. */
  readonly name: string
}

/** Replaces built-in texts of every `HnBreadcrumb` inside it. */
export const [HnBreadcrumbTextsProvider, useBreadcrumbTexts] =
  createTexts<HnBreadcrumbTexts>({ name: 'Breadcrumb' })
