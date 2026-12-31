import type { CSSProperties } from 'react'

/** The popup is as wide as the button, or wider. @internal */
export const POPUP_STYLE = {
  '--hn-popup-min-width': 'var(--anchor-width)',
} as CSSProperties

/** The place of the popup, for the positioner of Base UI. @internal */
export const POSITION = {
  className: 'hn-overlay-anchored',
  align: 'start',
  collisionPadding: 0,
  positionMethod: 'fixed',
  style: { maxBlockSize: 'var(--available-height)' },
} as const
