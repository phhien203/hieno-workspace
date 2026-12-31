'use client'
import '@hieno/styles/slider.css'
import '@hieno/tokens/tokens.css'
import { type CSSProperties, type Ref, useEffect, useRef } from 'react'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import { cx, useIsomorphicLayoutEffect, useMergedRefs } from '../shared'

export interface HnSliderProps extends Omit<
  FieldControlProps,
  'ref' | 'render' | 'type'
> {
  ref?: Ref<HTMLInputElement>
}

/** Where the thumb is, from 0 to 1. */
function position(value: number, min: unknown, max: unknown) {
  const start = Number(min || 0)
  const length = Number(max || 100) - start
  return length > 0 ? (value - start) / length : 0
}

// Only Firefox has a part of its own for the line before the thumb.
function showPosition(slider: HTMLInputElement) {
  slider.style.setProperty(
    '--hn-slider-position',
    String(position(slider.valueAsNumber, slider.min, slider.max)),
  )
}

/**
 * A native slider with the Hieno appearance, for a value that does not have to be exact. Place
 * it in an `HnField`.
 */
export function HnSlider({
  className,
  style,
  onChange,
  ref,
  ...props
}: HnSliderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { min, max } = props
  const value = props.value ?? props.defaultValue

  // The app, or a form library, can change the value at any time.
  useIsomorphicLayoutEffect(() => {
    if (inputRef.current) showPosition(inputRef.current)
  })
  useEffect(() => {
    const onReset = (event: Event) => {
      if (event.target !== inputRef.current?.form) return
      setTimeout(() => inputRef.current && showPosition(inputRef.current))
    }
    document.addEventListener('reset', onReset)
    return () => document.removeEventListener('reset', onReset)
  }, [])

  return (
    <FieldControl
      data-slot="slider"
      {...props}
      ref={useMergedRefs(inputRef, ref)}
      type="range"
      className={cx('hn-slider', className)}
      style={
        {
          ...style,
          // For the server. A slider without a value starts in the middle.
          '--hn-slider-position':
            value === undefined ? 0.5 : position(Number(value), min, max),
        } as CSSProperties
      }
      onChange={(event) => {
        onChange?.(event)
        showPosition(event.currentTarget as HTMLInputElement)
      }}
    />
  )
}
