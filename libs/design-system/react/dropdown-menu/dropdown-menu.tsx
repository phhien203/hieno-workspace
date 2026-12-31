'use client'
import { Menu } from '@base-ui/react/menu'
import { mergeProps } from '@base-ui/react/merge-props'
import type { BaseUIEvent } from '@base-ui/react/types'
import type { SyntheticEvent } from 'react'
import {
  type PartProps,
  TextContextProvider,
  useMergedRefs,
  useTextContextRef,
} from '../shared'

export type HnDropdownMenuProps = Pick<
  Menu.Root.Props,
  'children' | 'defaultOpen' | 'onOpenChange' | 'open'
>

/** A button and the menu that it opens. */
export function HnDropdownMenu(props: HnDropdownMenuProps) {
  return (
    <TextContextProvider>
      <Menu.Root {...props} modal={false} />
    </TextContextProvider>
  )
}

export type HnDropdownMenuTriggerProps = Omit<
  PartProps<Menu.Trigger.Props>,
  'closeDelay' | 'delay' | 'handle' | 'openOnHover' | 'payload'
>

// Base UI opens a menu when the button of the mouse goes down. Here a click does, so that people
// can still move away before they let go.
const waitForClick = (event: SyntheticEvent) =>
  (event as BaseUIEvent<SyntheticEvent>).preventBaseUIHandler()

/** The button that opens the menu. Use `render` to give it an appearance. */
export function HnDropdownMenuTrigger({
  ref,
  ...props
}: HnDropdownMenuTriggerProps) {
  return (
    <Menu.Trigger
      data-slot="dropdown-menu-trigger"
      {...mergeProps<'button'>(
        { onPointerDown: waitForClick, onMouseDown: waitForClick },
        props,
      )}
      ref={useMergedRefs(useTextContextRef(), ref)}
    />
  )
}
