'use client'
import { Field } from '@base-ui/react/field'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/field.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type ReactNode,
  createContext,
  use,
  useId,
  useMemo,
  useRef,
} from 'react'
import {
  type PartProps,
  cx,
  useIsomorphicLayoutEffect,
  useMergedRefs,
} from '../shared'
import {
  type HnFieldErrorTexts,
  fieldErrorText,
  useFieldErrorTexts,
} from './field-error-texts'
import { type HnFieldProblem, type HnValidate, useValidity } from './validity'

/**
 * What `HnFieldError` shows the error of, and what `HnHelperText` describes: a field, or a group
 * of options.
 *
 * @internal
 */
export interface ErrorSource {
  /** Whether it is time to show the error. */
  readonly isErrorShown: boolean
  readonly problem: HnFieldProblem | undefined
  /**
   * Links a text to a group, and returns a function that removes the link. In a field, Base UI
   * does this.
   */
  readonly describe?: (id: string) => () => void
}

/** @internal */
export const ErrorSourceContext = createContext<ErrorSource>({
  isErrorShown: false,
  problem: undefined,
})

function useDescribes(id: string, isActive = true) {
  const { describe } = use(ErrorSourceContext)
  useIsomorphicLayoutEffect(
    () => (isActive ? describe?.(id) : undefined),
    [describe, id, isActive],
  )
}

export interface HnFieldProps extends Omit<
  PartProps<Field.Root.Props>,
  | 'actionsRef'
  | 'dirty'
  | 'touched'
  | 'validate'
  | 'validationDebounceTime'
  | 'validationMode'
> {
  /**
   * Whether the value is wrong. Without it, the field shows what the browser finds, such as a
   * missing value, after people leave the control or submit the form.
   */
  invalid?: boolean
  /** Checks the value after the native rules. It returns a message, or nothing. */
  validate?: HnValidate
}

/**
 * Holds one form control with its label, helper text and error, and links them for assistive
 * technology.
 */
export function HnField({
  invalid,
  validate,
  className,
  children,
  ref,
  ...props
}: HnFieldProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const { hostProps, isErrorShown, problem } = useValidity({
    hostRef,
    invalid,
    validate,
  })
  const source = useMemo(
    () => ({ isErrorShown, problem }),
    [isErrorShown, problem],
  )

  return (
    <ErrorSourceContext value={source}>
      <Field.Root
        {...mergeProps<'div'>(hostProps, props)}
        ref={useMergedRefs(hostRef, ref)}
        data-slot="field"
        className={cx('hn-field', className)}
        invalid={isErrorShown}
      >
        {children}
      </Field.Root>
    </ErrorSourceContext>
  )
}

export type HnLabelProps = PartProps<Field.Label.Props>

/** The label of the control in the same `HnField`. */
export function HnLabel({ className, ...props }: HnLabelProps) {
  return (
    <Field.Label
      {...props}
      data-slot="label"
      className={cx('hn-label', className)}
    />
  )
}

export type HnLegendProps = ComponentProps<'legend'>

/** The name of an `HnFieldset` or `HnSelectionGroup`. It is the first element inside it. */
export function HnLegend({ className, ...props }: HnLegendProps) {
  return (
    <legend
      {...props}
      data-slot="legend"
      className={cx('hn-legend', className)}
    />
  )
}

/** The meaning of helper text. */
export type HnHelperTextVariant = 'success'

export interface HnHelperTextProps extends PartProps<Field.Description.Props> {
  /** The meaning, if it has one. `success` also changes the edge of the control. */
  variant?: HnHelperTextVariant
}

/**
 * Text that describes the control in the same `HnField`, or the group or fieldset that it is
 * in. Screen readers announce it when it changes.
 */
export function HnHelperText({
  variant,
  className,
  id,
  ...props
}: HnHelperTextProps) {
  const ownId = useId()
  useDescribes(id ?? ownId)
  return (
    <Field.Description
      render={<div />}
      {...props}
      id={id ?? ownId}
      data-slot="helper-text"
      className={cx('hn-helper-text', className)}
      aria-live="polite"
      data-variant={variant}
    />
  )
}

export interface HnFieldErrorProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /**
   * Replaces the message. A function gets the problem, or `undefined` if the app decided with
   * `invalid`.
   */
  children?: ReactNode | ((problem: HnFieldProblem | undefined) => ReactNode)
  /** Built-in texts to replace in this field. The others stay the same. */
  texts?: Partial<HnFieldErrorTexts>
}

/**
 * The error of the control in the same `HnField`, or of the `HnSelectionGroup` that it is in.
 * It appears after people leave the control or submit the form, and screen readers announce it.
 */
export function HnFieldError({
  children,
  texts,
  className,
  id,
  ...props
}: HnFieldErrorProps) {
  const { isErrorShown, problem } = use(ErrorSourceContext)
  const allTexts = useFieldErrorTexts(texts)
  const ownId = useId()
  const messageId = `${id ?? ownId}-message`
  useDescribes(messageId, isErrorShown)

  const content = typeof children === 'function' ? children(problem) : children

  // Screen readers announce changes inside a live region, so the element itself is always
  // present.
  return (
    <div
      {...props}
      id={id ?? ownId}
      data-slot="field-error"
      className={cx('hn-field-error', className)}
      aria-live="polite"
      aria-atomic="true"
    >
      {isErrorShown && (
        <Field.Error
          match
          id={messageId}
          render={<span />}
          className="hn-field-error-message"
        >
          {content || fieldErrorText(problem, allTexts)}
        </Field.Error>
      )}
    </div>
  )
}
