'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/scroll-area.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { cx, useMergedRefs, useScrollable } from '../shared'

export interface HnScrollAreaProps extends ComponentProps<'div'> {
  /** What the area contains, such as "Terms". Screen readers say it while the area scrolls. */
  'aria-label': string
}

/**
 * An area with a limited height that scrolls when its content does not fit. People can then
 * reach and scroll it with the keyboard.
 */
export function HnScrollArea({
  'aria-label': label,
  className,
  children,
  ref,
  ...props
}: HnScrollAreaProps) {
  const { isScrollable, props: area } = useScrollable()
  const { ref: areaRef, ...areaProps } = area
  // One element holds the content, so that a change of its size is noticed.
  return (
    <div
      {...mergeProps<'div'>(areaProps, props)}
      ref={useMergedRefs(areaRef, ref)}
      data-slot="scroll-area"
      className={cx('hn-scroll-area', className)}
      role={isScrollable ? 'region' : undefined}
      aria-label={isScrollable ? label : undefined}
    >
      <div className="hn-scroll-area-content">{children}</div>
    </div>
  )
}
