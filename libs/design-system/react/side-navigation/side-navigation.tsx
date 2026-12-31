'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/side-navigation.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, type ReactNode, useId, useState } from 'react'
import { type HnLinkBaseProps, LinkHint, useLinkBase } from '../link/link-base'
import { cx, flag, useControllable, useDisclosure } from '../shared'

export interface HnSideNavigationProps extends ComponentProps<'div'> {
  /** The name of the navigation, and the text of the button on a small screen. */
  label: string
}

/**
 * Shows the pages of one part of a site, next to the content. Put a `<ul>` with links and
 * groups inside it. On a small screen, a button opens it.
 */
export function HnSideNavigation({
  label,
  className,
  children,
  ...props
}: HnSideNavigationProps) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  const disclosure = useDisclosure(isOpen, () => setIsOpen(false), id)

  return (
    <div
      {...props}
      data-slot="side-navigation"
      className={cx('hn-side-navigation', className)}
    >
      <div {...disclosure}>
        <button
          className="hn-side-navigation-trigger"
          type="button"
          aria-controls={id}
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {label}
        </button>
        <nav
          className="hn-side-navigation-content"
          aria-label={label}
          data-open={flag(isOpen)}
          id={id}
        >
          {children}
        </nav>
      </div>
    </div>
  )
}

function Icon({ children }: { children?: ReactNode }) {
  return (
    children != null && (
      <span className="hn-side-navigation-icon" aria-hidden="true">
        {children}
      </span>
    )
  )
}

export interface HnSideNavigationLinkProps extends HnLinkBaseProps {
  /** A decorative icon before the text. */
  iconStart?: ReactNode
}

/**
 * A link in a side navigation. The page that is open has `aria-current="page"`. `render` makes
 * it the link of a router.
 */
export function HnSideNavigationLink({
  iconStart,
  external,
  target,
  texts,
  className,
  children,
  render,
  ref,
  ...props
}: HnSideNavigationLinkProps) {
  const { attributes, newTabText, externalText } = useLinkBase({
    external,
    target,
    texts,
  })
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      ...attributes,
      'data-slot': 'side-navigation-link',
      className: cx('hn-side-navigation-link', className),
      children: (
        <>
          <Icon>{iconStart}</Icon>
          <span>
            {children}
            <LinkHint texts={[newTabText, externalText]} />
          </span>
        </>
      ),
    },
  })
}

export interface HnSideNavigationGroupProps extends ComponentProps<'div'> {
  /** The text of the button. */
  label: ReactNode
  /** A decorative icon before the text of the button. */
  iconStart?: ReactNode
  /** Whether people see the links, when the app decides. */
  open?: boolean
  /**
   * Whether people see the links at first, when the app does not decide. Open the group that
   * holds the current page.
   */
  defaultOpen?: boolean
  /** Runs when people open or close the group. */
  onOpenChange?: (open: boolean) => void
}

/** A part of a side navigation that opens and closes. Put a `<ul>` with links inside it. */
export function HnSideNavigationGroup({
  label,
  iconStart,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: HnSideNavigationGroupProps) {
  const id = useId()
  const [open, setOpen] = useControllable(
    controlledOpen,
    defaultOpen,
    onOpenChange,
  )
  return (
    <div
      {...props}
      data-slot="side-navigation-group"
      className={cx('hn-side-navigation-group', className)}
    >
      <button
        className="hn-side-navigation-link"
        type="button"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon>{iconStart}</Icon>
        <span>{label}</span>
      </button>
      <div hidden={!open} id={id}>
        {children}
      </div>
    </div>
  )
}
