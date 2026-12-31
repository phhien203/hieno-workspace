'use client'
import {
  type FocusEvent,
  type MouseEvent,
  type RefObject,
  createContext,
  useCallback,
  useRef,
  useState,
} from 'react'
import { useIsomorphicLayoutEffect } from '../shared'

/** Replaces the `type` of the `HnInput` inside a component, such as to show a password. @internal */
export const InputTypeContext = createContext<string | undefined>(undefined)

interface Options {
  /** Runs when focus leaves both the input and the buttons. */
  readonly onLeave?: () => void
  /** A panel of the component that is at the end of the page. */
  readonly panelRef?: RefObject<HTMLElement | null>
}

/**
 * What components with buttons around a native input have in common. They wrap the input,
 * because it cannot contain other elements. Moving from the input to a button is not leaving
 * the field, and leaving a button is.
 *
 * Give `hostRef` and `hostProps` to the element around the input, and `buttonProps` to every
 * button.
 *
 * @internal
 */
export function useInputWithButtons({ onLeave, panelRef }: Options = {}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [isDisabled, setIsDisabled] = useState(false)
  const [labelId, setLabelId] = useState<string>()

  const getInput = useCallback(
    () =>
      hostRef.current?.querySelector<HTMLInputElement>(
        'input:not([type=hidden])',
      ),
    [],
  )

  const holds = useCallback(
    (node: EventTarget | null) =>
      Boolean(
        hostRef.current?.contains(node as Node | null) ||
        panelRef?.current?.contains(node as Node | null),
      ),
    [panelRef],
  )

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current
    const input = getInput()
    if (!host || !input) return

    // Form libraries show an error when the input loses focus, but moving to a button is not
    // leaving the field. The host gets the event first, so the input does not see it.
    const keep = (event: globalThis.FocusEvent) => {
      if (event.target === input && holds(event.relatedTarget)) {
        event.stopPropagation()
      }
    }
    host.addEventListener('focusout', keep, { capture: true })

    // The input gets its state and label from its own props or from the field.
    const update = () => {
      setIsDisabled(input.disabled)
      setLabelId(input.getAttribute('aria-labelledby') ?? undefined)
    }
    const observer = new MutationObserver(update)
    observer.observe(input, {
      attributeFilter: ['disabled', 'aria-labelledby'],
    })
    update()
    return () => {
      host.removeEventListener('focusout', keep, { capture: true })
      observer.disconnect()
    }
  }, [getInput, holds])

  /** Tells the field, the form and this component that people left, unless they did not. */
  const leave = (to: EventTarget | null) => {
    if (holds(to)) return
    // They know only the input, so leaving a button has to count as leaving it.
    getInput()?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
  }

  return {
    hostRef,
    getInput,
    leave,
    labelId,
    hostProps: {
      onBlur({ relatedTarget, target }: FocusEvent) {
        if (holds(relatedTarget)) return
        if (target === getInput()) onLeave?.()
        else leave(relatedTarget)
      },
    },
    buttonProps: {
      className: 'hn-input-button',
      type: 'button' as const,
      disabled: isDisabled,
      // Safari does not move focus to a button that people press, so it would look as if they
      // left the field.
      onMouseDown(event: MouseEvent<HTMLElement>) {
        event.preventDefault()
        event.currentTarget.focus()
      },
    },
  }
}

/** Replaces the text in an input, as if people had typed it. @internal */
export function typeInto(input: HTMLInputElement, text: string) {
  // React replaces the setter of the element itself, and would not notice the change.
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set?.call(input, text)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}
