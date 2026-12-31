'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/skip-link.css'
import '@hieno/tokens/tokens.css'
import type { MouseEvent } from 'react'
import { cx } from '../shared'

export type HnSkipLinkProps = useRender.ComponentProps<'a'>

// With a <base>, the browser would load the front page instead.
function skip(event: MouseEvent<HTMLAnchorElement>) {
  const { hash, ownerDocument } = event.currentTarget
  const target = ownerDocument.getElementById(decodeURIComponent(hash.slice(1)))
  if (!target) return

  event.preventDefault()
  if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
    target.tabIndex = -1
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), {
      once: true,
    })
  }
  target.focus()
  target.scrollIntoView()
}

/**
 * The first link of a page, which moves focus to the content. People see it only while it has
 * focus. Its `href` is `#` and the id of the content.
 */
export function HnSkipLink({
  className,
  onClick,
  render,
  ref,
  ...props
}: HnSkipLinkProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'skip-link',
      className: cx('hn-skip-link', className),
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event)
        if (!event.defaultPrevented) skip(event)
      },
    },
  })
}
