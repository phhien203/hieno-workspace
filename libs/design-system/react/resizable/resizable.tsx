'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/resizable.css'
import '@hieno/tokens/tokens.css'
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  createContext,
  use,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { cx, useControllable, useMergedRefs, useScrollable } from '../shared'

/** Whether the panels are next to each other or below each other. */
export type HnResizableOrientation = 'horizontal' | 'vertical'

/** How far an arrow key moves the handle, in per cent. */
const STEP = 5

/** How far the pointer can move during a press, in pixels. */
const PRESS_DISTANCE = 3

interface ResizableContextValue {
  readonly startId: string
  /** The size of the first panel, within its limits. */
  readonly current: number
  /** The size at first. */
  readonly initial: number
  readonly min: number
  readonly max: number
  readonly orientation: HnResizableOrientation
  readonly setSize: (size: number) => void
  readonly rootRef: RefObject<HTMLDivElement | null>
}

const ResizableContext = createContext<ResizableContextValue>({
  startId: '',
  current: 50,
  initial: 50,
  min: 10,
  max: 90,
  orientation: 'horizontal',
  setSize: () => undefined,
  rootRef: { current: null },
})

export interface HnResizableProps extends ComponentProps<'div'> {
  /** The size of the first panel in per cent, when the app decides. */
  size?: number
  /** The size of the first panel at first, in per cent, when the app does not decide. */
  defaultSize?: number
  /** Runs when people change the size. */
  onSizeChange?: (size: number) => void
  /** The smallest size of the first panel, in per cent. */
  min?: number
  /** The largest size of the first panel, in per cent. */
  max?: number
  /** Whether the panels are next to each other or below each other. */
  orientation?: HnResizableOrientation
}

/**
 * Two panels with a handle between them, which changes how they share the space. It holds an
 * `HnResizableStart`, an `HnResizableHandle` and an `HnResizableEnd`.
 */
export function HnResizable({
  size: sizeProp,
  defaultSize = 50,
  onSizeChange,
  min = 10,
  max = 90,
  orientation = 'horizontal',
  className,
  style,
  ref,
  ...props
}: HnResizableProps) {
  const [size, setSize] = useControllable(sizeProp, defaultSize, onSizeChange)
  const current = Math.min(max, Math.max(min, size))
  const [initial] = useState(current)
  const startId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const context = useMemo(
    () => ({
      startId,
      current,
      initial,
      min,
      max,
      orientation,
      setSize: (next: number) => setSize(Math.min(max, Math.max(min, next))),
      rootRef,
    }),
    [startId, current, initial, min, max, orientation, setSize],
  )

  return (
    <ResizableContext value={context}>
      <div
        {...props}
        ref={useMergedRefs(rootRef, ref)}
        data-slot="resizable"
        className={cx('hn-resizable', className)}
        data-orientation={orientation}
        style={{ ...style, '--hn-resizable-size': current } as CSSProperties}
      />
    </ResizableContext>
  )
}

/** A panel scrolls when its content does not fit. One element holds all of the content. */
function Panel({ id, ...props }: ComponentProps<'div'>) {
  const area = useScrollable()
  return (
    <div className="hn-resizable-panel" id={id} {...area.props}>
      <div {...props} />
    </div>
  )
}

export type HnResizableStartProps = Omit<ComponentProps<'div'>, 'id'>

/** The first panel. `size` is about this one. */
export function HnResizableStart(props: HnResizableStartProps) {
  const { startId } = use(ResizableContext)
  return <Panel data-slot="resizable-start" {...props} id={startId} />
}

export type HnResizableEndProps = Omit<ComponentProps<'div'>, 'id'>

/** The second panel, which gets the rest of the space. */
export function HnResizableEnd(props: HnResizableEndProps) {
  return <Panel data-slot="resizable-end" {...props} />
}

export interface HnResizableHandleProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /** What the handle changes, such as "Width of the list". */
  label: string
}

/** The handle between the panels. People drag it, press it, or move it with the arrow keys. */
export function HnResizableHandle({
  label,
  className,
  ...props
}: HnResizableHandleProps) {
  const { startId, current, initial, min, max, orientation, setSize, rootRef } =
    use(ResizableContext)
  const drag = useRef<{ x: number; y: number; hasMoved: boolean }>(undefined)
  const isHorizontal = orientation === 'horizontal'

  const isRightToLeft = () =>
    rootRef.current !== null &&
    getComputedStyle(rootRef.current).direction === 'rtl'

  const handlers = {
    onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return

      const forward = isRightToLeft() ? -STEP : STEP
      const steps: Partial<Record<string, number>> = isHorizontal
        ? { ArrowLeft: -forward, ArrowRight: forward }
        : { ArrowUp: -STEP, ArrowDown: STEP }
      const step = { ...steps, Home: -100, End: 100 }[event.key]
      if (step === undefined) return

      event.preventDefault()
      setSize(current + step)
    },
    onPointerDown(event: PointerEvent) {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { x: event.clientX, y: event.clientY, hasMoved: false }
    },
    onPointerMove({ clientX, clientY }: PointerEvent) {
      const start = drag.current
      if (!start || !rootRef.current) return

      start.hasMoved ||=
        Math.hypot(clientX - start.x, clientY - start.y) > PRESS_DISTANCE
      if (!start.hasMoved) return

      const box = rootRef.current.getBoundingClientRect()
      const share = isHorizontal
        ? (clientX - box.left) / box.width
        : (clientY - box.top) / box.height
      const isMirrored = isHorizontal && isRightToLeft()
      setSize(100 * (isMirrored ? 1 - share : share))
    },
    // Not everybody can drag. A press goes to the next of three sizes: the first one, the
    // largest and the smallest.
    onPointerUp() {
      const start = drag.current
      drag.current = undefined
      if (!start || start.hasMoved) return

      const sizes = [min, initial, max].sort((a, b) => a - b)
      setSize(sizes.find((size) => size > current + 1) ?? min)
    },
    onPointerCancel() {
      drag.current = undefined
    },
  }

  return (
    <div
      {...mergeProps<'div'>(handlers, props)}
      data-slot="resizable-handle"
      className={cx('hn-resizable-handle', className)}
      role="separator"
      tabIndex={0}
      aria-controls={startId}
      aria-label={label}
      aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
      aria-valuemax={max}
      aria-valuemin={min}
      aria-valuenow={Math.round(current)}
    />
  )
}
