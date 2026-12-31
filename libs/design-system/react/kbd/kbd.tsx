import '@hieno/styles/kbd.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import { cx } from '../shared'

export type HnKbdProps = ComponentProps<'kbd'>

/** A key that people press on the keyboard. */
export function HnKbd({ className, ...props }: HnKbdProps) {
  return <kbd {...props} data-slot="kbd" className={cx('hn-kbd', className)} />
}
