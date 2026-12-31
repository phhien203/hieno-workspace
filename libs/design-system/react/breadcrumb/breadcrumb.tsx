'use client'
import '@hieno/styles/breadcrumb.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { cx } from '../shared'
import { type HnBreadcrumbTexts, useBreadcrumbTexts } from './breadcrumb-texts'

export interface HnBreadcrumbProps extends ComponentProps<'nav'> {
  /** The name of the navigation, for screen readers. */
  'aria-label'?: string
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnBreadcrumbTexts>
}

/**
 * Shows where a page is in the site. Put an `<ol>` with links inside it, and the page itself
 * as the last item, in a `<span aria-current="page">`.
 */
export function HnBreadcrumb({
  'aria-label': label,
  texts,
  className,
  ...props
}: HnBreadcrumbProps) {
  const { name } = useBreadcrumbTexts(texts)
  return (
    <nav
      {...props}
      data-slot="breadcrumb"
      className={cx('hn-breadcrumb', className)}
      aria-label={label ?? name}
    />
  )
}
