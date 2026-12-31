'use client'
import {
  type FocusEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useIsomorphicLayoutEffect } from '../shared'

/** What is wrong with the value of a control. */
export type HnFieldProblem =
  | { readonly kind: 'required' | 'email' | 'pattern' | 'invalid' }
  | { readonly kind: 'time' | 'phone' }
  | { readonly kind: 'date'; readonly example: string }
  | { readonly kind: 'min' | 'max'; readonly limit: number | string }
  | { readonly kind: 'minLength' | 'maxLength'; readonly limit: number }
  /** The message of the app, from `validate` or `setCustomValidity()`. */
  | { readonly kind: 'custom'; readonly message: string }

type NativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/** Returns a message while a value is not right. */
export type HnValidate = (value: string) => string | null | undefined

// Problems that only a component of ours can see, such as a text that is not a date.
const ownProblems = new WeakMap<Element, HnFieldProblem>()

/**
 * Tells the field and the browser what is wrong with the text in a control, or that nothing is.
 * A form with a problem is not submitted.
 *
 * @internal
 */
export function setProblem(
  control: NativeControl,
  problem: HnFieldProblem | undefined,
) {
  if (problem) ownProblems.set(control, problem)
  else ownProblems.delete(control)
  // Nobody sees this text, because the field shows its own.
  control.setCustomValidity(problem ? problem.kind : '')
}

// Options that have a problem of their whole group. The browser then does not submit the form,
// but the field of the option leaves the error to the group.
const groupProblems = new WeakSet<Element>()

/**
 * Gives an option the problem of its group, or takes it away again.
 *
 * @internal
 */
export function setGroupProblem(
  option: HTMLInputElement,
  problem: HnFieldProblem | undefined,
) {
  if (problem) {
    groupProblems.add(option)
    setProblem(option, problem)
  } else if (groupProblems.delete(option)) {
    setProblem(option, undefined)
  }
}

// What a control gives the form, when that is not the text in it, such as a date.
const formValues = new WeakMap<Element, string>()

/**
 * Tells the field the value of a control that shows another text. `validate` gets this value.
 *
 * @internal
 */
export function setFormValue(control: NativeControl, value: string) {
  formValues.set(control, value)
}

function problemOf(control: NativeControl): HnFieldProblem | undefined {
  const { validity } = control
  if (!control.willValidate || validity.valid) return undefined

  // People should read what is wrong with the text, not that the value is missing.
  const own = ownProblems.get(control)
  if (own) return own

  const attribute = (name: string) => control.getAttribute(name) ?? ''
  if (validity.valueMissing) return { kind: 'required' }
  if (validity.typeMismatch) {
    return { kind: control.type === 'email' ? 'email' : 'invalid' }
  }
  if (validity.tooShort) {
    return { kind: 'minLength', limit: Number(attribute('minlength')) }
  }
  if (validity.tooLong) {
    return { kind: 'maxLength', limit: Number(attribute('maxlength')) }
  }
  if (validity.rangeUnderflow) return { kind: 'min', limit: attribute('min') }
  if (validity.rangeOverflow) return { kind: 'max', limit: attribute('max') }
  if (validity.patternMismatch) return { kind: 'pattern' }
  if (validity.customError) {
    return { kind: 'custom', message: control.validationMessage }
  }
  return { kind: 'invalid' }
}

// Forms that are moving focus to their first problem at the moment.
const focusing = new WeakSet<HTMLFormElement>()

interface ValidityOptions {
  /** The element that holds the controls. */
  readonly hostRef: RefObject<HTMLElement | null>
  /** Replaces what the browser says about the controls. */
  readonly invalid?: boolean
  readonly validate?: HnValidate
  /** Whether the element is a group of options, which has only the problems of the group. */
  readonly isGroup?: boolean
}

/**
 * Decides whether it is time to show the error of the controls in an element: after people
 * leave it, or after they submit the form. It reads the native validity, so it works with
 * every native attribute, and without JavaScript the browser checks the same rules.
 *
 * @internal
 */
export function useValidity({
  hostRef,
  invalid,
  validate,
  isGroup = false,
}: ValidityOptions) {
  const [problem, setProblemState] = useState<HnFieldProblem>()
  const [isLeft, setIsLeft] = useState(false)
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined)
  const validateRef = useRef(validate)

  const read = useCallback(() => {
    const controls =
      hostRef.current?.querySelectorAll<NativeControl>(
        'input, select, textarea',
      ) ?? []
    let next: HnFieldProblem | undefined
    for (const control of controls) {
      if (groupProblems.has(control) !== isGroup) continue
      if (validateRef.current && !ownProblems.has(control)) {
        const value = formValues.get(control) ?? control.value
        control.setCustomValidity(validateRef.current(value) ?? '')
      }
      next ??= problemOf(control)
    }
    setProblemState((last) =>
      JSON.stringify(last) === JSON.stringify(next) ? last : next,
    )
  }, [hostRef, isGroup])

  const leave = useCallback(() => {
    read()
    setIsLeft(true)
  }, [read])

  // The app can change a value or a rule at any time.
  useIsomorphicLayoutEffect(() => {
    validateRef.current = validate
    read()
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const onInvalid = (event: Event) => {
      const control = event.target as NativeControl
      if (groupProblems.has(control) !== isGroup) return
      // Our message replaces the one of the browser, which then does not move focus either.
      event.preventDefault()
      leave()
      const { form } = control
      if (form && focusing.has(form)) return
      if (form) {
        focusing.add(form)
        setTimeout(() => focusing.delete(form))
      }
      control.focus()
    }
    const onReset = (event: Event) => {
      if (!(event.target as Element).contains(host)) return
      setIsLeft(false)
      setTimeout(read)
    }
    host.addEventListener('invalid', onInvalid, { capture: true })
    document.addEventListener('reset', onReset)
    return () => {
      host.removeEventListener('invalid', onInvalid, { capture: true })
      document.removeEventListener('reset', onReset)
      clearTimeout(leaving.current)
    }
  }, [hostRef, isGroup, leave, read])

  return {
    problem,
    isLeft,
    read,
    leave,
    isErrorShown: invalid ?? (isLeft && problem !== undefined),
    hostProps: {
      onInput: read,
      onChange: read,
      onBlur(event: FocusEvent) {
        if (event.currentTarget.contains(event.relatedTarget)) return
        // A panel at the end of the page is a part of the field for React, and gets focus
        // right after this.
        clearTimeout(leaving.current)
        leaving.current = setTimeout(leave)
      },
      onFocus: () => clearTimeout(leaving.current),
    },
  }
}
