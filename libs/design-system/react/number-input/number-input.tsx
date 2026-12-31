'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/input-button.css'
import '@hieno/styles/number-input.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, useState } from 'react'
import { useInputWithButtons } from '../input/input-with-buttons'
import { createTexts, cx, useMergedRefs } from '../shared'

/** The built-in texts of `HnNumberInput`, which name its buttons. */
export interface HnNumberInputTexts {
  readonly decrease: string
  readonly increase: string
}

/** Replaces built-in texts of every `HnNumberInput` inside it. */
export const [HnNumberInputTextsProvider, useNumberInputTexts] =
  createTexts<HnNumberInputTexts>({
    decrease: 'Decrease',
    increase: 'Increase',
  })

export interface HnNumberInputProps extends ComponentProps<'div'> {
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnNumberInputTexts>
}

/**
 * Adds buttons that decrease and increase the value to the `<HnInput type="number">` inside
 * it. They use the native `min`, `max` and `step` of the input.
 */
export function HnNumberInput({
  texts,
  className,
  children,
  ref,
  ...props
}: HnNumberInputProps) {
  const { decrease, increase } = useNumberInputTexts(texts)
  const { hostRef, getInput, labelId, hostProps, buttonProps } =
    useInputWithButtons()
  // Focus stays on the button, so screen readers do not read the new value themselves.
  const [announcement, setAnnouncement] = useState('')

  const step = (direction: 'up' | 'down') => {
    const input = getInput()
    if (!input) return
    const previous = input.value
    if (direction === 'up') input.stepUp()
    else input.stepDown()

    if (input.value !== previous) {
      // The browser sends these only for its own buttons.
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }
    setAnnouncement(input.value)
  }

  // The input comes first, so that people reach it before its buttons.
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      {...mergeProps<'div'>(
        hostProps,
        { onInput: () => setAnnouncement('') },
        props,
      )}
      ref={useMergedRefs(hostRef, ref)}
      data-slot="number-input"
      className={cx('hn-number-input', className)}
    >
      {children}
      <button
        {...buttonProps}
        data-icon="minus"
        data-position="start"
        aria-label={decrease}
        onClick={() => step('down')}
      />
      <button
        {...buttonProps}
        data-icon="plus"
        data-position="end"
        aria-label={increase}
        onClick={() => step('up')}
      />
      <span className="hn-number-input-status" aria-live="polite">
        {announcement}
      </span>
    </div>
  )
}
