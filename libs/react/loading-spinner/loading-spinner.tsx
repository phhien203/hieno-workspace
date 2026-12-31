'use client'
import '@hieno/styles/loading-spinner.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, useEffect, useRef } from 'react'
import { createTexts, cx } from '../shared'
import { startLoading, stopLoading } from './loading-status'

/** What screen readers say about `HnLoadingSpinner`. */
export interface HnLoadingSpinnerTexts {
  /** When a spinner appears. */
  readonly loading: string
  /** When the last spinner disappears. */
  readonly finished: string
}

/** Replaces built-in texts of every `HnLoadingSpinner` inside it. */
export const [HnLoadingSpinnerTextsProvider, useLoadingSpinnerTexts] =
  createTexts<HnLoadingSpinnerTexts>({
    loading: 'The page is loading',
    finished: 'The page has loaded',
  })

/** The size of a loading spinner. */
export type HnLoadingSpinnerSize = 'medium' | 'small'

export interface HnLoadingSpinnerProps extends ComponentProps<'span'> {
  /** The size. */
  size?: HnLoadingSpinnerSize
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnLoadingSpinnerTexts>
}

/** Shows that something is loading, for as long as it is on the page. */
export function HnLoadingSpinner({
  size = 'medium',
  texts,
  className,
  ...props
}: HnLoadingSpinnerProps) {
  const allTexts = useLoadingSpinnerTexts(texts)
  const latest = useRef(allTexts)
  useEffect(() => {
    latest.current = allTexts
  })
  useEffect(() => {
    startLoading(latest.current.loading)
    return () => stopLoading(latest.current.finished)
  }, [])

  return (
    <span
      {...props}
      data-slot="loading-spinner"
      className={cx('hn-loading-spinner', className)}
      aria-hidden="true"
      data-size={size}
    />
  )
}
