'use client'
import '@hieno/styles/input.css'
import '@hieno/tokens/tokens.css'
import {
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  useCallback,
  useRef,
  useState,
} from 'react'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import {
  type HnFieldProblem,
  setFormValue,
  setProblem,
} from '../field/validity'
import {
  cx,
  useFormReset,
  useIsomorphicLayoutEffect,
  useMergedRefs,
} from '../shared'

/** How an input reads and writes its value. Every part has to stay the same object. @internal */
export interface TextFormat {
  /** Reads a text that is not empty. The result is `undefined` if it is not understood. */
  readonly parse: (text: string) => string | undefined
  /** Writes a value that is not empty. */
  readonly format: (value: string) => string
  /** What is wrong with a text that is not understood. */
  readonly problem: HnFieldProblem
  /** Whether the text stays as people typed it when they leave the input. */
  readonly keepsText?: boolean
}

/** The props of inputs whose value is not the text that people type. @internal */
export interface TypedInputProps extends Omit<
  FieldControlProps,
  'defaultValue' | 'onValueChange' | 'render' | 'type' | 'value'
> {
  /**
   * The value. It is empty without a value, and while the text is not understood.
   */
  value?: string
  /** The value at the start, when the app does not control it. */
  defaultValue?: string
  /** Runs when people change the value. */
  onValueChange?: (value: string) => void
}

interface UseTypedInputOptions extends Pick<
  TypedInputProps,
  'defaultValue' | 'onBlur' | 'onChange' | 'onValueChange' | 'value'
> {
  readonly textFormat: TextFormat
}

/**
 * What inputs have in common when the form gets another value than the text that people type,
 * such as a date. An empty text is an empty value. While a text is not understood, the value
 * is empty too, so the form never keeps an old one, and the field has a problem.
 *
 * @internal
 */
export function useTypedInput({
  value: controlled,
  defaultValue = '',
  onValueChange,
  onChange,
  onBlur,
  textFormat,
}: UseTypedInputOptions) {
  const inputRef = useRef<HTMLInputElement>(null)
  const hasProblem = useRef(false)
  const start = controlled ?? defaultValue
  const [state, setState] = useState(() => read(start, textFormat))
  const write = (value: string) => setState(read(value, textFormat))

  // The app changed the value, or how it writes values. An empty value that stays empty leaves
  // a text with a problem as it is.
  let { text, value } = state
  const next = controlled ?? value
  if (next !== value || textFormat !== state.textFormat) {
    if (next || next !== value) text = read(next, textFormat).text
    value = next
    setState({ text, value, textFormat })
  }

  const report = useCallback(
    (text: string, value: string) => {
      const input = inputRef.current
      if (!input) return
      setFormValue(input, value)
      const isWrong = text.trim() !== '' && !value
      // Only its own problem, because the app can have a message for the same input.
      if (isWrong || hasProblem.current) {
        setProblem(input, isWrong ? textFormat.problem : undefined)
      }
      hasProblem.current = isWrong
    },
    [textFormat],
  )
  useIsomorphicLayoutEffect(() => report(text, value), [report, text, value])

  useFormReset(inputRef, () => write(start))

  return {
    value,
    inputRef,
    inputProps: {
      value: text,
      onChange(event: ChangeEvent<HTMLInputElement>) {
        const text = event.currentTarget.value
        const typed = toAsciiDigits(text.trim())
        const next = (typed && textFormat.parse(typed)) || ''
        // The field reads the problem right after this event.
        report(text, next)
        setState({ text, value: next, textFormat })
        onChange?.(event as Parameters<NonNullable<typeof onChange>>[0])
        if (next !== value) onValueChange?.(next)
      },
      onBlur(event: FocusEvent<HTMLInputElement>) {
        if (value && !textFormat.keepsText) write(value)
        onBlur?.(event as Parameters<NonNullable<typeof onBlur>>[0])
      },
    },
  }
}

function read(value: string, textFormat: TextFormat) {
  return { value, text: value && textFormat.format(value), textFormat }
}

/** A native input with `useTypedInput`. A native form gets the value, not the text. @internal */
export function TypedInput({
  value: controlled,
  defaultValue,
  onValueChange,
  onChange,
  onBlur,
  textFormat,
  className,
  ref,
  ...props
}: TypedInputProps & { type?: 'tel' | 'text'; textFormat: TextFormat }) {
  const { value, inputRef, inputProps } = useTypedInput({
    value: controlled,
    defaultValue,
    onValueChange,
    onChange,
    onBlur,
    textFormat,
  })

  return (
    <FieldControl
      type="text"
      {...props}
      {...inputProps}
      ref={useMergedRefs(inputRef, ref)}
      className={cx('hn-input', className)}
      // The name can also come from the field.
      render={({ name, ...input }: ComponentProps<'input'>) => (
        <>
          <input {...input} />
          {name && (
            <input
              type="hidden"
              name={name}
              value={value}
              disabled={input.disabled}
              form={input.form}
            />
          )}
        </>
      )}
    />
  )
}

/** Arabic and Persian keyboards have their own digits. @internal */
export function toAsciiDigits(text: string): string {
  return text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
    String(digit.charCodeAt(0) & 0xf),
  )
}
