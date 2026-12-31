'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import '@hieno/styles/selection-group.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type FocusEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useDescriptions } from '../field/descriptions'
import { ErrorSourceContext } from '../field/field'
import {
  type HnFieldProblem,
  setGroupProblem,
  useValidity,
} from '../field/validity'
import { cx, flag, useIsomorphicLayoutEffect, useMergedRefs } from '../shared'
import { GroupContext } from './group'

/** How the options of a group are placed. */
export type HnSelectionGroupDirection = 'vertical' | 'horizontal'

export interface HnSelectionGroupProps extends ComponentProps<'fieldset'> {
  /** How the options are placed. */
  direction?: HnSelectionGroupDirection
  /**
   * Whether people have to choose an option: one of the radio buttons, or at least one of the
   * checkboxes. With `aria-required` instead, the group only has the mark, and the app checks.
   */
  required?: boolean
  /**
   * Whether the choice is wrong. Without it, the group finds out itself. The error waits until
   * people leave the whole group or submit the form, also with a form library that is faster.
   */
  invalid?: boolean
  /**
   * Checks the values of the chosen options, after `required`. It returns a message, or
   * nothing.
   */
  validate?: (values: readonly string[]) => string | null | undefined
  /** The native name of every option without its own. */
  name?: string
}

type Rules = Pick<HnSelectionGroupProps, 'required' | 'validate'>

function groupProblem(
  { required, validate }: Rules,
  options: HTMLInputElement[],
): HnFieldProblem | undefined {
  const values = options
    .filter((option) => option.checked)
    .map((option) => option.value)
  if (required && values.length === 0) return { kind: 'required' }
  const message = validate?.(values)
  return message ? { kind: 'custom', message } : undefined
}

/**
 * A native fieldset that holds related checkboxes or radio buttons, with one error and helper
 * text for all of them. Each option is in its own `HnField`.
 */
export function HnSelectionGroup({
  direction = 'vertical',
  required = false,
  invalid,
  validate,
  name,
  className,
  children,
  ref,
  'aria-describedby': ownDescribedBy,
  'aria-required': ariaRequired,
  ...props
}: HnSelectionGroupProps) {
  const hostRef = useRef<HTMLFieldSetElement>(null)
  const rules = useRef<Rules>({})
  const radioName = useId()
  const [radioCount, setRadioCount] = useState(0)
  const { describe, describedBy } = useDescriptions(ownDescribedBy)

  // The browser has no rule for several checkboxes. So every option has the problem of the
  // group, and the browser then does not submit the form.
  const check = useCallback(() => {
    const options = [
      ...(hostRef.current?.querySelectorAll<HTMLInputElement>(
        'input[type=checkbox], input[type=radio]',
      ) ?? []),
    ]
    const enabled = options.filter((option) => !option.matches(':disabled'))
    const problem = enabled.length
      ? groupProblem(rules.current, enabled)
      : undefined
    for (const option of options) {
      setGroupProblem(option, enabled.includes(option) ? problem : undefined)
    }
  }, [])

  // These come before those of `useValidity`, which reads what they find.
  useIsomorphicLayoutEffect(() => {
    rules.current = { required, validate }
    check()
  })
  useEffect(() => {
    const onReset = () => setTimeout(check)
    document.addEventListener('reset', onReset)
    return () => document.removeEventListener('reset', onReset)
  }, [check])

  const validity = useValidity({ hostRef, isGroup: true })
  const { hostProps, isLeft, leave, problem, read } = validity

  // Moving from one option to the next is enough for a form library to find an error.
  const [isEntered, setIsEntered] = useState(false)
  const isErrorShown =
    invalid === undefined
      ? validity.isErrorShown
      : invalid && (isLeft || !isEntered)
  useEffect(() => {
    const onSubmit = (event: Event) => {
      if ((event.target as Element).contains(hostRef.current)) leave()
    }
    document.addEventListener('submit', onSubmit, { capture: true })
    return () =>
      document.removeEventListener('submit', onSubmit, { capture: true })
  }, [leave])

  // A press on a label takes focus away, and the release gives it to the option. Until then,
  // people have not left the group.
  const press = useRef<'none' | 'pressed' | 'left'>('none')
  const visitProps = {
    onMouseDown({ currentTarget }: MouseEvent) {
      press.current = 'pressed'
      const { ownerDocument } = currentTarget
      const release = () => {
        const hasLeft = press.current === 'left'
        press.current = 'none'
        if (hasLeft && !currentTarget.contains(ownerDocument.activeElement)) {
          leave()
        }
      }
      // The click, which moves focus, comes after this event.
      ownerDocument.addEventListener('mouseup', () => setTimeout(release), {
        once: true,
      })
    },
    onFocus() {
      hostProps.onFocus()
      // An error that is already there stays.
      if (!invalid) setIsEntered(true)
    },
    onBlur(event: FocusEvent) {
      if (press.current === 'none') hostProps.onBlur(event)
      else press.current = 'left'
    },
  }

  const group = useMemo(
    () => ({
      name,
      radioName: name ?? radioName,
      isRequired: required,
      addRadio() {
        setRadioCount((count) => count + 1)
        return () => setRadioCount((count) => count - 1)
      },
      refresh() {
        check()
        read()
      },
    }),
    [check, name, radioName, read, required],
  )
  const source = useMemo(
    () => ({ describe, isErrorShown, problem }),
    [describe, isErrorShown, problem],
  )

  const isRadioGroup = radioCount > 0
  const isMarked = required || ariaRequired === true || ariaRequired === 'true'

  return (
    <GroupContext value={group}>
      <ErrorSourceContext value={source}>
        <fieldset
          // ARIA allows the required and invalid states on a radio group, but not on the
          // group that a fieldset is by itself.
          role={isRadioGroup ? 'radiogroup' : undefined}
          aria-invalid={(isRadioGroup && isErrorShown) || undefined}
          aria-required={(isRadioGroup && isMarked) || undefined}
          {...mergeProps<'fieldset'>(
            {
              ...hostProps,
              ...visitProps,
              onChangeCapture: check,
              onInputCapture: check,
            },
            props,
          )}
          ref={useMergedRefs(hostRef, ref)}
          data-slot="selection-group"
          data-direction={direction}
          data-invalid={flag(isErrorShown)}
          data-required={flag(isMarked)}
          aria-describedby={describedBy}
          className={cx('hn-selection-group', className)}
        >
          {children}
        </fieldset>
      </ErrorSourceContext>
    </GroupContext>
  )
}
