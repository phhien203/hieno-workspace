'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/footer.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps, ReactNode } from 'react'
import { type HnLinkBaseProps, LinkHint, useLinkBase } from '../link/link-base'
import { cx } from '../shared'
import {
  type HnFooterTexts,
  HnFooterTextsProvider,
  useFooterTexts,
} from './footer-texts'

const NO_TEXTS = {}

export interface HnFooterProps extends ComponentProps<'footer'> {
  /** Built-in texts to replace in this footer. The others stay the same. */
  texts?: Partial<HnFooterTexts>
}

/** The end of every page of a site: links, contact details and who made it. */
export function HnFooter({
  texts = NO_TEXTS,
  className,
  children,
  ...props
}: HnFooterProps) {
  return (
    <footer
      {...props}
      data-slot="footer"
      className={cx('hn-footer', className)}
    >
      <div className="hn-footer-content">
        <HnFooterTextsProvider texts={texts}>{children}</HnFooterTextsProvider>
      </div>
    </footer>
  )
}

export type HnFooterTitleProps = useRender.ComponentProps<'h2'>

/** The name of the site. `render={<div />}` makes it an ordinary text. */
export function HnFooterTitle({
  className,
  render,
  ref,
  ...props
}: HnFooterTitleProps) {
  return useRender({
    defaultTagName: 'h2',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'footer-title',
      className: cx('hn-footer-title', className),
    },
  })
}

export interface HnFooterNavigationProps extends ComponentProps<'nav'> {
  /** The name of the navigation, for screen readers. */
  'aria-label'?: string
}

/** The pages of the site. Put a `<ul>` with links inside it, or groups. */
export function HnFooterNavigation({
  'aria-label': label,
  className,
  ...props
}: HnFooterNavigationProps) {
  const { navigation } = useFooterTexts()
  return (
    <nav
      {...props}
      data-slot="footer-navigation"
      className={cx('hn-footer-navigation', className)}
      aria-label={label ?? navigation}
    />
  )
}

export type HnFooterGroupProps = ComponentProps<'div'>

/** Links that belong together: a heading and a `<ul>`. */
export function HnFooterGroup({ className, ...props }: HnFooterGroupProps) {
  return (
    <div
      {...props}
      data-slot="footer-group"
      className={cx('hn-footer-group', className)}
    />
  )
}

export type HnFooterGroupHeadingProps = useRender.ComponentProps<'h3'>

/** The heading of a group. It can hold a link. Choose another level with `render={<h2 />}`. */
export function HnFooterGroupHeading({
  className,
  render,
  ref,
  ...props
}: HnFooterGroupHeadingProps) {
  return useRender({
    defaultTagName: 'h3',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'footer-group-heading',
      className: cx('hn-footer-group-heading', className),
    },
  })
}

export type HnFooterUtilitiesProps = ComponentProps<'div'>

/** A row for contact details and links to social media. */
export function HnFooterUtilities({
  className,
  ...props
}: HnFooterUtilitiesProps) {
  return (
    <div
      {...props}
      data-slot="footer-utilities"
      className={cx('hn-footer-utilities', className)}
    />
  )
}

export type HnFooterBaseProps = ComponentProps<'div'>

/** The last row: the logo, the copyright and links such as the accessibility statement. */
export function HnFooterBase({ className, ...props }: HnFooterBaseProps) {
  return (
    <div
      {...props}
      data-slot="footer-base"
      className={cx('hn-footer-base', className)}
    />
  )
}

export type HnFooterLogoProps = useRender.ComponentProps<'a'>

/**
 * A link around the logo of the app. `render` makes it the link of a router, or only the logo
 * with `render={<img alt="…" src="…" />}`.
 */
export function HnFooterLogo({
  className,
  render,
  ref,
  ...props
}: HnFooterLogoProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      'data-slot': 'footer-logo',
      className: cx('hn-footer-logo', className),
    },
  })
}

export interface HnFooterLinkProps extends HnLinkBaseProps {
  /** A decorative icon before the text. */
  iconStart?: ReactNode
}

/** A link in the footer. `render` makes it the link of a router. */
export function HnFooterLink({
  iconStart,
  external,
  target,
  texts,
  className,
  children,
  render,
  ref,
  ...props
}: HnFooterLinkProps) {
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
      'data-slot': 'footer-link',
      className: cx('hn-footer-link', className),
      children: (
        <>
          {iconStart != null && (
            <span className="hn-footer-icon" aria-hidden="true">
              {iconStart}
            </span>
          )}
          {children}
          <LinkHint texts={[newTabText, externalText]} />
        </>
      ),
    },
  })
}

export type HnFooterBackToTopProps = ComponentProps<'button'>

/** Goes to the start of the page. Without content, it has a built-in text. */
export function HnFooterBackToTop({
  className,
  children,
  onClick,
  ...props
}: HnFooterBackToTopProps) {
  const { backToTop } = useFooterTexts()
  return (
    <button
      type="button"
      {...props}
      data-slot="footer-back-to-top"
      className={cx('hn-footer-back-to-top', className)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        const { body, defaultView } = event.currentTarget.ownerDocument
        // The next Tab then goes to the first link of the page.
        body.tabIndex = -1
        body.focus({ preventScroll: true })
        body.removeAttribute('tabindex')
        defaultView?.scrollTo({ top: 0 })
      }}
    >
      {children ?? backToTop}
    </button>
  )
}
