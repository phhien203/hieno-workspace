'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/header.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type ReactNode,
  createContext,
  use,
  useId,
  useMemo,
  useState,
} from 'react'
import { type HnLinkBaseProps, LinkHint, useLinkBase } from '../link/link-base'
import { cx, flag, useControllable, useDisclosure } from '../shared'
import {
  type HnHeaderTexts,
  HnHeaderTextsProvider,
  useHeaderTexts,
} from './header-texts'

interface HeaderContextValue {
  readonly navigationId: string
  readonly isOpen: boolean
  readonly setIsOpen: (isOpen: boolean) => void
}

const HeaderContext = createContext<HeaderContextValue | undefined>(undefined)

function useHeader() {
  const context = use(HeaderContext)
  if (!context) {
    throw new Error('The navigation of a header needs an HnHeader around it.')
  }
  return context
}

const NO_TEXTS = {}

export interface HnHeaderProps extends ComponentProps<'header'> {
  /** An `HnHeaderUniversalBar`, which is above everything else. */
  universalBar?: ReactNode
  /** Built-in texts to replace in this header. The others stay the same. */
  texts?: Partial<HnHeaderTexts>
}

/**
 * The top of every page of a site. It holds an `HnHeaderBar` with the logo and the actions, and
 * an `HnHeaderNavigation`.
 */
export function HnHeader({
  universalBar,
  texts = NO_TEXTS,
  className,
  children,
  ...props
}: HnHeaderProps) {
  const navigationId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const context = useMemo(
    () => ({ navigationId, isOpen, setIsOpen }),
    [navigationId, isOpen],
  )
  const disclosure = useDisclosure(isOpen, () => setIsOpen(false), navigationId)
  return (
    <header
      {...props}
      data-slot="header"
      className={cx('hn-header', className)}
    >
      <HnHeaderTextsProvider texts={texts}>
        <HeaderContext value={context}>
          {universalBar}
          <div {...disclosure} className="hn-header-content">
            {children}
          </div>
        </HeaderContext>
      </HnHeaderTextsProvider>
    </header>
  )
}

export type HnHeaderUniversalBarProps = ComponentProps<'div'>

/** Links to other sites of the same organisation, above the bar with the logo. */
export function HnHeaderUniversalBar({
  className,
  ...props
}: HnHeaderUniversalBarProps) {
  return (
    <div
      {...props}
      data-slot="header-universal-bar"
      className={cx('hn-header-universal-bar', className)}
    />
  )
}

export type HnHeaderBarProps = ComponentProps<'div'>

/** The row with the logo, the actions, the button of the navigation and the languages. */
export function HnHeaderBar({ className, ...props }: HnHeaderBarProps) {
  return (
    <div
      {...props}
      data-slot="header-bar"
      className={cx('hn-header-bar', className)}
    />
  )
}

export type HnHeaderLogoProps = useRender.ComponentProps<'a'>

/**
 * The link to the front page, with the logo of the app and the name of the site. `render` makes
 * it the link of a router.
 */
export function HnHeaderLogo({
  className,
  render,
  ref,
  ...props
}: HnHeaderLogoProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'header-logo',
      className: cx('hn-header-logo', className),
    },
  })
}

export type HnHeaderActionsProps = ComponentProps<'div'>

/** Holds the actions and menus of the bar. */
export function HnHeaderActions({ className, ...props }: HnHeaderActionsProps) {
  return (
    <div
      {...props}
      data-slot="header-actions"
      className={cx('hn-header-actions', className)}
    />
  )
}

function Icon({ children }: { children?: ReactNode }) {
  return (
    children != null && (
      <span className="hn-header-icon" aria-hidden="true">
        {children}
      </span>
    )
  )
}

export interface HnHeaderActionProps extends useRender.ComponentProps<'button'> {
  /** A decorative icon above the text. */
  iconStart?: ReactNode
}

/** A button in the bar. `render={<a href="…" />}` makes it a link. */
export function HnHeaderAction({
  iconStart,
  className,
  children,
  render,
  ref,
  ...props
}: HnHeaderActionProps) {
  return useRender({
    defaultTagName: 'button',
    render,
    ref,
    props: {
      // Another element can be a link, which has no such type.
      ...(!render && { type: 'button' }),
      ...props,
      'data-slot': 'header-action',
      className: cx('hn-header-action', className),
      children: (
        <>
          <Icon>{iconStart}</Icon>
          {children}
        </>
      ),
    },
  })
}

export interface HnHeaderMenuProps extends ComponentProps<'div'> {
  /** The text of the button. */
  label: ReactNode
  /** A decorative icon above the text of the button. */
  iconStart?: ReactNode
  /** Whether people see the panel, when the app decides. */
  open?: boolean
  /** Whether people see the panel at first, when the app does not decide. */
  defaultOpen?: boolean
  /** Runs when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Whether the panel is as wide as the header, such as for a search. */
  wide?: boolean
}

/** A button in the bar that opens a panel, such as a search or the account of a person. */
export function HnHeaderMenu({
  label,
  iconStart,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  wide = false,
  className,
  children,
  ...props
}: HnHeaderMenuProps) {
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
      data-slot="header-menu"
      data-wide={flag(wide)}
      className={cx('hn-header-menu', className)}
    >
      <div {...disclosure} className="hn-header-menu-content">
        <button
          className="hn-header-action"
          type="button"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon>{iconStart}</Icon>
          {label}
        </button>
        <div className="hn-header-panel" hidden={!open} id={id}>
          {children}
        </div>
      </div>
    </div>
  )
}

export type HnHeaderMenuItemProps = useRender.ComponentProps<'a'>

/**
 * A link in the panel of a menu. `render` makes it the link of a router, or a button with
 * `render={<button type="button" />}`. The panel closes when people press it.
 */
export function HnHeaderMenuItem({
  className,
  render,
  ref,
  ...props
}: HnHeaderMenuItemProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'header-menu-item',
      'data-closes': '',
      className: cx('hn-header-panel-item', className),
    },
  })
}

export type HnHeaderTriggerProps = ComponentProps<'button'>

/**
 * The button that opens the navigation on a small screen, after the actions. Leave it out when
 * there is no navigation. Without content, it has a built-in text.
 */
export function HnHeaderTrigger({
  className,
  children,
  onClick,
  ...props
}: HnHeaderTriggerProps) {
  const { navigationId, isOpen, setIsOpen } = useHeader()
  const { menu } = useHeaderTexts()
  return (
    <button
      type="button"
      {...props}
      data-slot="header-trigger"
      className={cx('hn-header-action hn-header-trigger', className)}
      aria-controls={navigationId}
      aria-expanded={isOpen}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) setIsOpen(!isOpen)
      }}
    >
      <span className="hn-header-icon" aria-hidden="true" />
      {children ?? menu}
    </button>
  )
}

export type HnHeaderLanguagesProps = ComponentProps<'ul'>

/** The languages of the site, at the end of the bar. Each `<li>` holds an `HnHeaderLanguage`. */
export function HnHeaderLanguages({
  className,
  ...props
}: HnHeaderLanguagesProps) {
  return (
    <ul
      // Safari does not treat a list without marks as a list.
      role="list"
      {...props}
      data-slot="header-languages"
      className={cx('hn-header-languages', className)}
    />
  )
}

export type HnHeaderLanguageProps = useRender.ComponentProps<'a'>

/**
 * A language. Give it a `lang`, and `aria-current="true"` when the page is in it. `render` makes
 * it the link of a router, or a button with `render={<button type="button" />}`.
 */
export function HnHeaderLanguage({
  className,
  render,
  ref,
  ...props
}: HnHeaderLanguageProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'header-language',
      className: cx('hn-header-language', className),
    },
  })
}

export interface HnHeaderNavigationProps extends Omit<
  ComponentProps<'nav'>,
  'id'
> {
  /** The name of the navigation, for screen readers. */
  'aria-label'?: string
}

/** The most important pages of the site. Put a `<ul>` with links and submenus inside it. */
export function HnHeaderNavigation({
  'aria-label': label,
  className,
  ...props
}: HnHeaderNavigationProps) {
  const { navigationId, isOpen } = useHeader()
  const { navigation } = useHeaderTexts()
  return (
    <nav
      {...props}
      data-slot="header-navigation"
      className={cx('hn-header-navigation', className)}
      aria-label={label ?? navigation}
      data-open={flag(isOpen)}
      id={navigationId}
    />
  )
}

export type HnHeaderLinkProps = HnLinkBaseProps

/**
 * A link in the navigation. The page that is open has `aria-current="page"`. `render` makes it
 * the link of a router.
 */
export function HnHeaderLink({
  external,
  target,
  texts,
  className,
  children,
  render,
  ref,
  ...props
}: HnHeaderLinkProps) {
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
      'data-slot': 'header-link',
      className: cx('hn-header-link', className),
      children: (
        <>
          {children}
          <LinkHint texts={[newTabText, externalText]} />
        </>
      ),
    },
  })
}

export interface HnHeaderSubmenuProps extends ComponentProps<'div'> {
  /** The text of the button. */
  label: ReactNode
  /** Whether people see the links, when the app decides. */
  open?: boolean
  /** Whether people see the links at first, when the app does not decide. */
  defaultOpen?: boolean
  /** Runs when the submenu opens or closes. */
  onOpenChange?: (open: boolean) => void
}

/** A part of the navigation that opens and closes. Put a `<ul>` with links inside it. */
export function HnHeaderSubmenu({
  label,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: HnHeaderSubmenuProps) {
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
      data-slot="header-submenu"
      className={cx('hn-header-submenu', className)}
    >
      <div {...disclosure} className="hn-header-submenu-content">
        <button
          className="hn-header-link"
          type="button"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {label}
        </button>
        <div className="hn-header-submenu-panel" hidden={!open} id={id}>
          {children}
        </div>
      </div>
    </div>
  )
}
