'use client'
import '@hieno/styles/scroll-button.css'
import '@hieno/tokens/tokens.css'
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react'

const NOTHING_HIDDEN = {
  isScrollable: false,
  hasMoreBefore: false,
  hasMoreAfter: false,
}

/** An area that scrolls when its content does not fit. @internal */
export interface Scrollable<
  Area extends HTMLElement = HTMLDivElement,
> extends Readonly<typeof NOTHING_HIDDEN> {
  /** The attributes of the area. It needs one child that holds all of its content. */
  props: {
    ref: RefObject<Area | null>
    tabIndex: 0 | undefined
    'data-scroll-start': '' | undefined
    'data-scroll-end': '' | undefined
    onScroll: () => void
  }
  /** Scrolls by most of the visible part, in the direction of the text. */
  scrollPage: (direction: 1 | -1) => void
  /** Scrolls an element in the area to its centre, and leaves the page where it is. */
  reveal: (element: HTMLElement) => void
  /** Measures again. Needed when the content overflows, because its own size stays the same. */
  update: () => void
}

/**
 * People can reach the area with the keyboard while its content does not fit, because not every
 * browser lets them scroll it otherwise. `takesFocus` is false when the controls in it do that.
 *
 * @internal
 */
export function useScrollable<Area extends HTMLElement = HTMLDivElement>(
  takesFocus = true,
): Scrollable<Area> {
  const ref = useRef<Area>(null)
  const [state, setState] = useState(NOTHING_HIDDEN)

  const update = useCallback(() => {
    const area = ref.current
    if (!area) return
    const hidden = area.scrollWidth - area.clientWidth
    // Negative from right to left, and not always a whole number.
    const scrolled = Math.abs(area.scrollLeft)
    const next = {
      isScrollable: hidden > 1 || area.scrollHeight - area.clientHeight > 1,
      hasMoreBefore: hidden > 1 && scrolled > 1,
      hasMoreAfter: hidden > 1 && scrolled < hidden - 1,
    }
    setState((last) =>
      last.isScrollable === next.isScrollable &&
      last.hasMoreBefore === next.hasMoreBefore &&
      last.hasMoreAfter === next.hasMoreAfter
        ? last
        : next,
    )
  }, [])

  useEffect(() => {
    const area = ref.current
    if (!area) return
    const observer = new ResizeObserver(update)
    observer.observe(area)
    if (area.firstElementChild) observer.observe(area.firstElementChild)
    return () => observer.disconnect()
  }, [update])

  const scrollPage = useCallback((direction: 1 | -1) => {
    const area = ref.current
    if (!area) return
    const sign = getComputedStyle(area).direction === 'rtl' ? -1 : 1
    area.scrollLeft += sign * direction * area.clientWidth * 0.75
  }, [])

  const reveal = useCallback((element: HTMLElement) => {
    if (!ref.current) return
    const area = ref.current.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    ref.current.scrollLeft +=
      box.left + box.width / 2 - (area.left + area.width / 2)
  }, [])

  return {
    ...state,
    scrollPage,
    reveal,
    update,
    props: {
      ref,
      tabIndex: takesFocus && state.isScrollable ? 0 : undefined,
      'data-scroll-start': state.hasMoreBefore ? '' : undefined,
      'data-scroll-end': state.hasMoreAfter ? '' : undefined,
      onScroll: update,
    },
  }
}

/**
 * The buttons at the edges of a row that does not fit. They are only for a pointer: the
 * keyboard and screen readers go through the controls in the row.
 *
 * @internal
 */
export function ScrollButtons({ area }: { area: Scrollable }) {
  return (
    <>
      {area.hasMoreBefore && (
        <button
          className="hn-scroll-button"
          type="button"
          aria-hidden="true"
          data-side="start"
          tabIndex={-1}
          onClick={() => area.scrollPage(-1)}
        />
      )}
      {area.hasMoreAfter && (
        <button
          className="hn-scroll-button"
          type="button"
          aria-hidden="true"
          data-side="end"
          tabIndex={-1}
          onClick={() => area.scrollPage(1)}
        />
      )}
    </>
  )
}
