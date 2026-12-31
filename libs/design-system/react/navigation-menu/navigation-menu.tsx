'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/navigation-menu.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, type ReactNode, useId } from 'react'
import { cx, useControllable, useDisclosure } from '../shared'

// The navigation menu of Base UI also opens when the pointer passes, and puts its panels at
// the end of the page. Here a panel opens only with a press, and is below the whole row.

export type HnNavigationMenuProps = ComponentProps<'nav'>

/**
 * Links to the parts of a site or an app, some of them in panels that open. Put a `<ul>`
 * inside it, and give it an `aria-label`.
 */
export function HnNavigationMenu({
  className,
  ...props
}: HnNavigationMenuProps) {
  return (
    <nav
      {...props}
      data-slot="navigation-menu"
      className={cx('hn-navigation-menu', className)}
    />
  )
}

export type HnNavigationMenuLinkProps = useRender.ComponentProps<'a'>

/**
 * A link in the row or in a panel. The page that is open has `aria-current="page"`. `render`
 * makes it the link of a router.
 */
export function HnNavigationMenuLink({
  className,
  render,
  ref,
  ...props
}: HnNavigationMenuLinkProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'navigation-menu-link',
      className: cx('hn-navigation-menu-link', className),
    },
  })
}

export type HnNavigationMenuTextProps = ComponentProps<'span'>

/** A short text in a link of a panel, which says more about the page. */
export function HnNavigationMenuText({
  className,
  ...props
}: HnNavigationMenuTextProps) {
  return (
    <span
      {...props}
      data-slot="navigation-menu-text"
      className={cx('hn-navigation-menu-text', className)}
    />
  )
}

export interface HnNavigationMenuPanelProps extends ComponentProps<'div'> {
  /** The text of the button. */
  label: ReactNode
  /** Whether people see the panel, when the app decides. */
  open?: boolean
  /** Whether people see the panel at first, when the app does not decide. */
  defaultOpen?: boolean
  /** Runs when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void
}

/** A button in the row that opens a panel. Put a `<ul>` with links inside it. */
export function HnNavigationMenuPanel({
  label,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: HnNavigationMenuPanelProps) {
  const id = useId()
  const [open, setOpen] = useControllable(
    controlledOpen,
    defaultOpen,
    onOpenChange,
  )
  const disclosure = useDisclosure(open, () => setOpen(false), id)
  return (
    <div
      {...props}
      data-slot="navigation-menu-panel"
      className={cx('hn-navigation-menu-group', className)}
    >
      <div {...disclosure}>
        <button
          className="hn-navigation-menu-link"
          type="button"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {label}
        </button>
        <div className="hn-navigation-menu-panel" hidden={!open} id={id}>
          {children}
        </div>
      </div>
    </div>
  )
}
