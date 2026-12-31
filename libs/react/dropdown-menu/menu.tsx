'use client'
import { Menu } from '@base-ui/react/menu'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/menu.css'
import '@hieno/styles/overlay.css'
import '@hieno/tokens/tokens.css'
import {
  type FocusEvent,
  type ReactNode,
  type RefObject,
  createContext,
  use,
  useRef,
} from 'react'
import { type PartProps, cx, useTextContext } from '../shared'

/**
 * Whether the menu opens at its last item. Base UI does not do that in a menubar.
 *
 * @internal
 */
export const MenuStartContext = createContext<RefObject<boolean> | null>(null)

/** @internal Where a menu is, when it is not next to a button. */
export const MenuOffsetContext = createContext(0)

export type HnMenuContentProps = PartProps<Menu.Popup.Props>

/**
 * A list of things that people can do, in a dropdown menu, a context menu, a menubar or a
 * submenu. Its name is the text of its button, unless you set an `aria-label`.
 */
export function HnMenuContent({ className, ...props }: HnMenuContentProps) {
  const { dir, lang } = useTextContext()
  const startsAtEnd = use(MenuStartContext)
  const offset = use(MenuOffsetContext)
  const started = useRef<Element>(null)

  // After a press with the pointer, Base UI gives focus to the menu itself. Here every menu
  // starts at an item, so that people see where the arrow keys begin.
  const start = ({ currentTarget: menu, target }: FocusEvent) => {
    if (started.current === menu || !menu.contains(target)) return
    started.current = menu
    const isAtEnd = startsAtEnd?.current ?? false
    if (startsAtEnd) startsAtEnd.current = false
    if (target !== menu && !isAtEnd) return
    const items = menu.querySelectorAll<HTMLElement>(
      '[role^=menuitem]:not([aria-disabled=true])',
    )
    items[isAtEnd ? items.length - 1 : 0]?.focus({ preventScroll: true })
  }

  return (
    <Menu.Portal>
      <Menu.Positioner
        // The library that places the panel reads the direction here.
        dir={dir}
        className="hn-overlay-anchored"
        align="start"
        alignOffset={offset}
        sideOffset={offset}
        collisionPadding={0}
        positionMethod="fixed"
      >
        {/* A submenu is next to its item. */}
        <MenuOffsetContext value={0}>
          <MenuStartContext value={null}>
            <Menu.Popup
              dir={dir}
              lang={lang}
              {...mergeProps<'div'>({ onFocus: start }, props)}
              data-slot="menu-content"
              className={cx('hn-menu', className)}
            />
          </MenuStartContext>
        </MenuOffsetContext>
      </Menu.Positioner>
    </Menu.Portal>
  )
}

// Without `render`, an item is a native button.
const asButton = (render: unknown) =>
  render ? {} : { nativeButton: true, render: <button type="button" /> }

function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="hn-menu-item-icon" aria-hidden="true">
      {children}
    </span>
  )
}

export interface HnMenuItemProps extends PartProps<Menu.Item.Props> {
  /** Whether people cannot choose it. They can still find it. */
  disabled?: boolean
  /** Whether the menu closes after people choose it. */
  closeOnClick?: boolean
  /** A decorative icon before the text. */
  iconStart?: ReactNode
}

/** Something that people can do. `render={<a href="…" />}` makes it a link. */
export function HnMenuItem({
  className,
  iconStart,
  children,
  ...props
}: HnMenuItemProps) {
  return (
    <Menu.Item
      {...asButton(props.render)}
      {...props}
      data-slot="menu-item"
      className={cx('hn-menu-item', className)}
    >
      {iconStart != null && <Icon>{iconStart}</Icon>}
      {children}
    </Menu.Item>
  )
}

export interface HnMenuItemCheckboxProps extends PartProps<Menu.CheckboxItem.Props> {
  /** Whether it is on, when the app decides. */
  checked?: boolean
  /** Whether it is on at first, when the app does not decide. */
  defaultChecked?: boolean
  /** Runs when people turn it on or off. */
  onCheckedChange?: Menu.CheckboxItem.Props['onCheckedChange']
  /** Whether people cannot change it. They can still find it. */
  disabled?: boolean
  /** Whether the menu closes after people change it. */
  closeOnClick?: boolean
}

/** An item that people turn on and off. */
export function HnMenuItemCheckbox({
  className,
  ...props
}: HnMenuItemCheckboxProps) {
  return (
    <Menu.CheckboxItem
      closeOnClick
      {...asButton(props.render)}
      {...props}
      data-slot="menu-item-checkbox"
      className={cx('hn-menu-item', className)}
    />
  )
}

export type HnMenuGroupProps = PartProps<Menu.Group.Props>

/** Items that belong together under an `HnMenuGroupLabel`. */
export function HnMenuGroup({ className, ...props }: HnMenuGroupProps) {
  return (
    <Menu.Group
      {...props}
      data-slot="menu-group"
      className={cx('hn-menu-group', className)}
    />
  )
}

export type HnMenuGroupLabelProps = PartProps<Menu.GroupLabel.Props>

/** What the items of a group have in common, which is also the name of the group. */
export function HnMenuGroupLabel({
  className,
  ...props
}: HnMenuGroupLabelProps) {
  return (
    <Menu.GroupLabel
      {...props}
      data-slot="menu-group-label"
      className={cx('hn-menu-group-label', className)}
    />
  )
}

export interface HnMenuRadioGroupProps extends Omit<
  PartProps<Menu.RadioGroup.Props>,
  'defaultValue' | 'onValueChange' | 'value'
> {
  /** The value of the chosen item, when the app decides. */
  value?: string
  /** The value of the item that is chosen at first, when the app does not decide. */
  defaultValue?: string
  /** Runs when people choose another item. */
  onValueChange?: (value: string) => void
}

/** Items of which one is always chosen. Its label is what people choose, such as "Sort by". */
export function HnMenuRadioGroup({
  className,
  ...props
}: HnMenuRadioGroupProps) {
  return (
    <Menu.RadioGroup
      {...props}
      data-slot="menu-radio-group"
      className={cx('hn-menu-group', className)}
    />
  )
}

export interface HnMenuItemRadioProps extends Omit<
  PartProps<Menu.RadioItem.Props>,
  'value'
> {
  /** What the `value` of the group is while this item is chosen. */
  value: string
  /** Whether people cannot choose it. They can still find it. */
  disabled?: boolean
  /** Whether the menu closes after people choose it. */
  closeOnClick?: boolean
}

/** One of the items in an `HnMenuRadioGroup`. */
export function HnMenuItemRadio({ className, ...props }: HnMenuItemRadioProps) {
  return (
    <Menu.RadioItem
      closeOnClick
      {...asButton(props.render)}
      {...props}
      data-slot="menu-item-radio"
      className={cx('hn-menu-item', className)}
    />
  )
}

export type HnMenuSeparatorProps = PartProps<Menu.Separator.Props>

/** A line between items. */
export function HnMenuSeparator(props: HnMenuSeparatorProps) {
  return (
    <Menu.Separator data-slot="menu-separator" render={<hr />} {...props} />
  )
}

export type HnMenuSubProps = Pick<
  Menu.SubmenuRoot.Props,
  'children' | 'defaultOpen' | 'onOpenChange' | 'open'
>

/** An item and the submenu that it opens. It holds an `HnMenuSubTrigger` and an `HnMenuContent`. */
export function HnMenuSub(props: HnMenuSubProps) {
  return <Menu.SubmenuRoot {...props} />
}

export interface HnMenuSubTriggerProps extends Omit<
  PartProps<Menu.SubmenuTrigger.Props>,
  'closeDelay' | 'delay' | 'openOnHover'
> {
  /** Whether people cannot open the submenu. They can still find the item. */
  disabled?: boolean
  /** A decorative icon before the text. */
  iconStart?: ReactNode
}

/** The item that opens a submenu. */
export function HnMenuSubTrigger({
  className,
  iconStart,
  children,
  ...props
}: HnMenuSubTriggerProps) {
  return (
    <Menu.SubmenuTrigger
      {...asButton(props.render)}
      {...props}
      data-slot="menu-sub-trigger"
      className={cx('hn-menu-item', className)}
    >
      {iconStart != null && <Icon>{iconStart}</Icon>}
      {children}
    </Menu.SubmenuTrigger>
  )
}
