'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/input-button.css'
import '@hieno/styles/password-input.css'
import '@hieno/tokens/tokens.css'
import type { ComponentProps } from 'react'
import {
  InputTypeContext,
  useInputWithButtons,
} from '../input/input-with-buttons'
import { createTexts, cx, useControllable, useMergedRefs } from '../shared'

/** The built-in texts of `HnPasswordInput`, which name its button. */
export interface HnPasswordInputTexts {
  readonly show: string
  readonly hide: string
}

/** Replaces built-in texts of every `HnPasswordInput` inside it. */
export const [HnPasswordInputTextsProvider, usePasswordInputTexts] =
  createTexts<HnPasswordInputTexts>({
    show: 'Show password',
    hide: 'Hide password',
  })

export interface HnPasswordInputProps extends ComponentProps<'div'> {
  /** Whether the password is visible, when the app controls it. */
  revealed?: boolean
  /** Whether the password is visible at the start. */
  defaultRevealed?: boolean
  /** Runs when people press the button, and when they leave while the password is visible. */
  onRevealedChange?: (revealed: boolean) => void
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnPasswordInputTexts>
}

/**
 * Adds a button that shows and hides the password to the `HnInput` inside it, and sets the
 * `type` of the input. The password is hidden again when people leave the field.
 */
export function HnPasswordInput({
  revealed: controlled,
  defaultRevealed = false,
  onRevealedChange,
  texts,
  className,
  children,
  ref,
  ...props
}: HnPasswordInputProps) {
  const { show, hide } = usePasswordInputTexts(texts)
  const [revealed, setRevealed] = useControllable(
    controlled,
    defaultRevealed,
    onRevealedChange,
  )
  const { hostRef, hostProps, buttonProps } = useInputWithButtons({
    onLeave: () => {
      if (revealed) setRevealed(false)
    },
  })

  return (
    <div
      {...mergeProps<'div'>(hostProps, props)}
      ref={useMergedRefs(hostRef, ref)}
      data-slot="password-input"
      className={cx('hn-password-input', className)}
    >
      <InputTypeContext value={revealed ? 'text' : 'password'}>
        {children}
      </InputTypeContext>
      <button
        {...buttonProps}
        data-icon={revealed ? 'eye-off' : 'eye'}
        data-position="end"
        aria-label={revealed ? hide : show}
        onClick={() => setRevealed(!revealed)}
      />
    </div>
  )
}
