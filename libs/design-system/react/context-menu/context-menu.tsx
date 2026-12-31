'use client'
import { ContextMenu } from '@base-ui/react/context-menu'
import { MenuOffsetContext } from '../dropdown-menu/menu'
import {
  type PartProps,
  TextContextProvider,
  useMergedRefs,
  useTextContextRef,
} from '../shared'

/** How far the menu is from the pointer, in pixels. */
const OFFSET = 2

export interface HnContextMenuProps extends Pick<
  ContextMenu.Root.Props,
  'children' | 'onOpenChange'
> {
  /** Whether the browser shows its own menu instead. */
  disabled?: boolean
}

/**
 * An area and the menu that opens where people press the right button of the mouse. The same
 * actions need a visible button too.
 */
export function HnContextMenu({ children, ...props }: HnContextMenuProps) {
  return (
    <TextContextProvider>
      <ContextMenu.Root {...props}>
        <MenuOffsetContext value={OFFSET}>{children}</MenuOffsetContext>
      </ContextMenu.Root>
    </TextContextProvider>
  )
}

export type HnContextMenuTriggerProps = PartProps<ContextMenu.Trigger.Props>

/** The area. A menu of a button in it is an ordinary dropdown menu. */
export function HnContextMenuTrigger({
  ref,
  children,
  ...props
}: HnContextMenuTriggerProps) {
  return (
    <ContextMenu.Trigger
      {...props}
      ref={useMergedRefs(useTextContextRef(), ref)}
      data-slot="context-menu-trigger"
    >
      <MenuOffsetContext value={0}>{children}</MenuOffsetContext>
    </ContextMenu.Trigger>
  )
}
