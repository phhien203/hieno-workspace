'use client'
import '@hieno/styles/carousel.css'
import '@hieno/tokens/tokens.css'
import {
  Children,
  type ComponentProps,
  createContext,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { HnButton } from '../button'
import {
  cx,
  useControllable,
  useIsomorphicLayoutEffect,
  useMergedRefs,
  useScrollable,
} from '../shared'
import { type HnCarouselTexts, useCarouselTexts } from './carousel-texts'

const CarouselContext = createContext<{
  slides: readonly Element[]
  texts?: Partial<HnCarouselTexts>
}>({ slides: [] })

export interface HnCarouselProps extends Omit<
  ComponentProps<'section'>,
  'aria-label'
> {
  /** What the slides are, such as "Photos of the library". Screen readers say it. */
  'aria-label': string
  /** The index of the slide at the start, when the app decides. The first one is 0. */
  selected?: number
  /** The index of the slide at the start at first, when the app does not decide. */
  defaultSelected?: number
  /** Runs when another slide is at the start. */
  onSelectedChange?: (selected: number) => void
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnCarouselTexts>
}

/**
 * Shows slides in a row that people scroll, swipe or go through with two buttons. It never moves
 * by itself.
 */
export function HnCarousel({
  'aria-label': label,
  selected: selectedProp,
  defaultSelected = 0,
  onSelectedChange,
  texts: ownTexts,
  className,
  children,
  ...props
}: HnCarouselProps) {
  const texts = useCarouselTexts(ownTexts)
  const [selected, setSelected] = useControllable(
    selectedProp,
    defaultSelected,
    onSelectedChange,
  )
  const area = useScrollable()
  const areaRef = area.props.ref
  const row = useRef<HTMLDivElement>(null)
  // Undefined until the browser has them. Any component can render a slide.
  const [slides, setSlides] = useState<readonly Element[]>()
  // The slides that people see, measured after each change.
  const [seen, setSeen] = useState({ first: selected, last: selected })
  // Where the area is now. It opens at the first slide.
  const position = useRef({ first: 0, last: 0 })

  /** People see a slide when at least half of it is in the area. */
  const update = () => {
    if (!areaRef.current || !row.current) return
    const box = areaRef.current.getBoundingClientRect()
    const visible = [...row.current.children].flatMap((element, index) => {
      const slide = element.getBoundingClientRect()
      const width =
        Math.min(box.right, slide.right) - Math.max(box.left, slide.left)
      return slide.width > 0 && width >= slide.width / 2 ? [index] : []
    })
    const [first] = visible
    if (first === undefined) return

    const next = { first, last: visible.at(-1) ?? first }
    position.current = next
    setSeen((old) =>
      old.first === next.first && old.last === next.last ? old : next,
    )
    if (first !== selected) setSelected(first)
  }

  const goTo = (index: number) => {
    const element = areaRef.current
    const slide = row.current?.children[index]?.getBoundingClientRect()
    if (element && slide) {
      const box = element.getBoundingClientRect()
      const { direction, paddingInlineStart } = getComputedStyle(element)
      const padding = Number.parseFloat(paddingInlineStart) || 0
      element.scrollLeft +=
        direction === 'rtl'
          ? slide.right - (box.right - padding)
          : slide.left - (box.left + padding)
    }
    // At the end, the area cannot scroll far enough, and there is no event if it did not move.
    update()
  }

  /** Goes to the selected slide. While the area is hidden, that has to wait. */
  const follow = () => {
    if (selected !== position.current.first) goTo(selected)
    else update()
  }

  const latestFollow = useRef(follow)
  useIsomorphicLayoutEffect(() => {
    latestFollow.current = follow
  })

  useIsomorphicLayoutEffect(() => {
    const element = row.current
    if (!element) return
    const read = () => setSlides([...element.children])
    read()
    const observer = new MutationObserver(read)
    observer.observe(element, { childList: true })
    return () => observer.disconnect()
  }, [])

  const { update: updateArea } = area
  useIsomorphicLayoutEffect(() => {
    // Slides that come and go do not change the size of the area.
    updateArea()
    latestFollow.current()
  }, [selected, slides, updateArea])

  useEffect(() => {
    const observer = new ResizeObserver(() => latestFollow.current())
    if (areaRef.current) observer.observe(areaRef.current)
    if (row.current) observer.observe(row.current)
    return () => observer.disconnect()
  }, [areaRef])

  const count = slides?.length ?? Children.toArray(children).length
  const { first, last } = seen
  const context = useMemo(
    () => ({ slides: slides ?? [], texts: ownTexts }),
    [slides, ownTexts],
  )

  return (
    <CarouselContext value={context}>
      <section
        {...props}
        data-slot="carousel"
        className={cx('hn-carousel', className)}
        aria-label={label}
        aria-roledescription={texts.carousel}
      >
        <div className="hn-carousel-controls">
          <HnButton
            type="button"
            size="small"
            variant="secondary"
            aria-disabled={first === 0 || undefined}
            aria-label={texts.previous}
            iconStart={
              <span className="hn-carousel-icon" data-direction="previous" />
            }
            onClick={() => goTo(Math.max(0, first - (last - first + 1)))}
          />
          <HnButton
            type="button"
            size="small"
            variant="secondary"
            aria-disabled={last >= count - 1 || undefined}
            aria-label={texts.next}
            iconStart={
              <span className="hn-carousel-icon" data-direction="next" />
            }
            onClick={() => goTo(Math.min(last + 1, count - 1))}
          />
          <p className="hn-carousel-position" role="status">
            {texts.position(first + 1, last + 1, count)}
          </p>
        </div>
        <div
          {...area.props}
          className="hn-carousel-scroll"
          role={area.isScrollable ? 'group' : undefined}
          aria-label={area.isScrollable ? label : undefined}
          onScroll={() => {
            area.props.onScroll()
            update()
          }}
        >
          <div ref={row} className="hn-carousel-slides">
            {children}
          </div>
        </div>
      </section>
    </CarouselContext>
  )
}

export type HnCarouselSlideProps = ComponentProps<'div'>

/** One slide, directly inside an `HnCarousel`. */
export function HnCarouselSlide({
  className,
  ref,
  ...props
}: HnCarouselSlideProps) {
  const { slides, texts: ownTexts } = use(CarouselContext)
  const texts = useCarouselTexts(ownTexts)
  const [element, setElement] = useState<HTMLDivElement | null>(null)
  const number = element ? slides.indexOf(element) + 1 : 0
  return (
    <div
      role="group"
      aria-label={
        number > 0 ? texts.position(number, number, slides.length) : undefined
      }
      aria-roledescription={texts.slide}
      {...props}
      ref={useMergedRefs(setElement, ref)}
      data-slot="carousel-slide"
      className={cx('hn-carousel-slide', className)}
    />
  )
}
