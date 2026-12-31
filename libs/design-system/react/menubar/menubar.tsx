'use client'
import { Menu } from '@base-ui/react/menu'
import { Menubar } from '@base-ui/react/menubar'
import { mergeProps } from '@base-ui/react/merge-props'
import type { BaseUIEvent } from '@base-ui/react/types'
import '@hieno/styles/menubar.css'
import '@hieno/tokens/tokens.css'
import { type KeyboardEvent, use, useRef } from 'react'
import { MenuStartContext } from '../dropdown-menu/menu'
import {
  type PartProps,
  TextContextProvider,
  cx,
  useMergedRefs,
  useTextContextRef,
} from '../shared'

export type HnMenubarProps = Omit<
  PartProps<Menubar.Props>,
  'disabled' | 'loopFocus' | 'modal' | 'orientation'
>

/**
 * A row of menus that is always visible, for an app that works like a desktop program. Give
 * it an `aria-label`.
 */
export function HnMenubar(props: HnMenubarProps) {
  return (
    <TextContextProvider>
      <Bar {...props} />
    </TextContextProvider>
  )
}

function Bar({ className, ref, ...props }: HnMenubarProps) {
  const read = useTextContextRef()

  // Base UI skips disabled buttons, and then nobody finds them.
  const move = (event: KeyboardEvent<HTMLElement>) => {
    const bar = event.currentTarget
    const items = [...bar.querySelectorAll<HTMLElement>('.hn-menubar-item')]
    const index = items.indexOf(event.target as HTMLElement)
    if (index === -1) return
    const isRtl = getComputedStyle(bar).direction === 'rtl'
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    ;(event as BaseUIEvent<typeof event>).preventBaseUIHandler()
    items.at((index + (isRtl ? -step : step)) % items.length)?.focus()
  }

  return (
    <Menubar
      {...mergeProps<'div'>(
        {
          onKeyDown: move,
          // The direction can change with the language.
          onFocus: ({ currentTarget }) => read(currentTarget),
        },
        props,
      )}
      ref={useMergedRefs(read, ref)}
      data-slot="menubar"
      className={cx('hn-menubar', className)}
      modal={false}
    />
  )
}

export type HnMenubarMenuProps = Pick<
  Menu.Root.Props,
  'children' | 'defaultOpen' | 'onOpenChange' | 'open'
>

/** A button in the row and its menu. It holds an `HnMenubarTrigger` and an `HnMenuContent`. */
export function HnMenubarMenu({ onOpenChange, ...props }: HnMenubarMenuProps) {
  const startsAtEnd = useRef(false)
  return (
    <MenuStartContext value={startsAtEnd}>
      <Menu.Root
        {...props}
        onOpenChange={(open, details) => {
          if (open && details.trigger?.ariaDisabled === 'true') details.cancel()
          else onOpenChange?.(open, details)
        }}
      />
    </MenuStartContext>
  )
}

export interface HnMenubarTriggerProps extends Omit<
  PartProps<Menu.Trigger.Props>,
  'closeDelay' | 'delay' | 'handle' | 'openOnHover' | 'payload'
> {
  /** Whether people cannot open the menu. They can still find the button. */
  disabled?: boolean
}

/** A button in the row, which opens its menu. */
export function HnMenubarTrigger({
  className,
  disabled = false,
  ...props
}: HnMenubarTriggerProps) {
  const startsAtEnd = use(MenuStartContext)
  // Base UI opens a menu of a menubar only with the down arrow.
  const openAtEnd = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowUp' || disabled || !startsAtEnd) return
    event.preventDefault()
    startsAtEnd.current = true
    event.currentTarget.click()
  }
  return (
    <Menu.Trigger
      {...mergeProps<'button'>({ onKeyDown: openAtEnd }, props)}
      data-slot="menubar-trigger"
      className={cx('hn-menubar-item', className)}
      aria-disabled={disabled || undefined}
    />
  )
}
