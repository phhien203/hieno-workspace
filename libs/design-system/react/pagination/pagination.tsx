'use client'
import { useRender } from '@base-ui/react/use-render'
import '@hieno/styles/pagination.css'
import '@hieno/styles/visually-hidden.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type MouseEvent,
  type ReactElement,
  useState,
} from 'react'
import { cx, useControllable } from '../shared'
import { type HnPaginationTexts, usePaginationTexts } from './pagination-texts'

type Item = number | 'start' | 'end'

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index)

/** The pages to show. The row has the same length on every page, so that nothing moves. */
function visibleItems(page: number, count: number, siblings: number): Item[] {
  // The first and last page, both gaps, and the current page with its siblings.
  const length = 2 * siblings + 5
  if (count <= length) return range(1, count)

  const edge = length - 2
  if (page <= edge - siblings) return [...range(1, edge), 'end', count]
  if (page > count - edge + siblings) {
    return [1, 'start', ...range(count - edge + 1, count)]
  }
  return [1, 'start', ...range(page - siblings, page + siblings), 'end', count]
}

export interface HnPaginationProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /** How many pages there are. */
  pageCount: number
  /** The page that is open, when the app decides. The first one is 1. */
  page?: number
  /** The page that is open at first, when the app does not decide. */
  defaultPage?: number
  /** Runs when people go to another page. */
  onPageChange?: (page: number) => void
  /**
   * Gives the address of a page. With it, the pages are links that people can copy and open in
   * a new tab, and that work before the app runs. A plain click only changes `page`.
   */
  pageHref?: (page: number) => string
  /**
   * Gives the link of a router to a page, instead of `pageHref`. The router goes to the page
   * after a click.
   */
  renderLink?: (page: number) => ReactElement<Record<string, unknown>>
  /** How many pages to show on each side of the current one. */
  siblingCount?: number
  /** Whether to leave out the button for the previous page. */
  hidePrevious?: boolean
  /** Whether to leave out the button for the next page. */
  hideNext?: boolean
  /** The name of the navigation, for a page with more than one. */
  'aria-label'?: string
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnPaginationTexts>
}

interface PageControlProps
  extends
    Pick<HnPaginationProps, 'pageHref' | 'renderLink'>,
    ComponentProps<'a'> {
  page: number
  /** The page to link to while people cannot go to `page`. */
  disabledPage?: number
  onOpen: (page: number) => void
}

/** A link or a button that goes to a page. */
function PageControl({
  page,
  disabledPage,
  pageHref,
  renderLink,
  onOpen,
  ...props
}: PageControlProps) {
  const isDisabled = disabledPage !== undefined

  const onClick = (event: MouseEvent) => {
    if (isDisabled) {
      event.preventDefault()
      return
    }
    if (renderLink || pageHref) {
      // With one of these keys, people want a new tab or window, or to save the page.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return
      }
      if (!renderLink) event.preventDefault()
    }
    onOpen(page)
  }

  const link = {
    ...(isDisabled && { role: 'link', tabIndex: -1 }),
    ...(!renderLink && { href: isDisabled ? undefined : pageHref?.(page) }),
  }
  return useRender({
    defaultTagName: pageHref ? 'a' : 'button',
    // The link of a router needs an address. The element stays the same, so it keeps focus.
    render: renderLink?.(disabledPage ?? page),
    props: {
      ...(renderLink || pageHref ? link : { type: 'button' }),
      ...props,
      'aria-disabled': isDisabled || undefined,
      onClick,
    },
  })
}

/** Lets people go through the pages of a list. The app loads the page that `page` says. */
export function HnPagination({
  pageCount,
  page: controlledPage,
  defaultPage = 1,
  onPageChange,
  pageHref,
  renderLink,
  siblingCount = 1,
  hidePrevious = false,
  hideNext = false,
  'aria-label': label,
  texts,
  className,
  ...props
}: HnPaginationProps) {
  const allTexts = usePaginationTexts(texts)
  const [page, setPage] = useControllable(
    controlledPage,
    defaultPage,
    onPageChange,
  )
  const [hasChanged, setHasChanged] = useState(false)

  // A list can get shorter while `page` stays the same.
  const current = Math.max(1, Math.min(page, pageCount))
  const siblings = Math.max(0, Math.trunc(siblingCount))

  const shared = {
    pageHref,
    renderLink,
    onOpen(next: number) {
      if (next === page) return
      setHasChanged(true)
      setPage(next)
    },
  }
  // At the first and last page these stay, because focus would be lost with them.
  const step = (name: 'previous' | 'next', to: number) => (
    <PageControl
      {...shared}
      page={to}
      disabledPage={to < 1 || to > pageCount ? current : undefined}
      className="hn-pagination-step"
      data-step={name}
    >
      <span className="hn-pagination-step-label">{allTexts[name]}</span>
    </PageControl>
  )

  return (
    <div
      {...props}
      data-slot="pagination"
      className={cx('hn-pagination', className)}
    >
      {pageCount > 0 && (
        <>
          <nav
            className="hn-pagination-content"
            aria-label={label ?? allTexts.name}
          >
            {!hidePrevious && step('previous', current - 1)}
            <ul className="hn-pagination-pages">
              {visibleItems(current, pageCount, siblings).map((item) => (
                <li key={item}>
                  {typeof item === 'string' ? (
                    <span className="hn-pagination-gap">…</span>
                  ) : (
                    <PageControl
                      {...shared}
                      page={item}
                      className="hn-pagination-page"
                      aria-current={item === current ? 'page' : undefined}
                      aria-label={allTexts.page(item)}
                    >
                      {item}
                    </PageControl>
                  )}
                </li>
              ))}
            </ul>
            {!hideNext && step('next', current + 1)}
          </nav>
          <span className="hn-visually-hidden" role="status">
            {hasChanged ? allTexts.opened(current) : ''}
          </span>
        </>
      )}
    </div>
  )
}
