'use client'
import { type RefObject, useEffect, useRef } from 'react'

/**
 * Runs when the form of an input is reset. The browser only resets native inputs that keep their
 * own value, so a component that keeps it in React has to do it itself.
 *
 * @internal
 */
export function useFormReset(
  inputRef: RefObject<HTMLInputElement | null>,
  onReset: () => void,
) {
  const latest = useRef(onReset)
  useEffect(() => {
    latest.current = onReset
  })
  useEffect(() => {
    const listener = (event: Event) => {
      const form = inputRef.current?.form
      if (form && event.target === form && !event.defaultPrevented) {
        latest.current()
      }
    }
    document.addEventListener('reset', listener)
    return () => document.removeEventListener('reset', listener)
  }, [inputRef])
}
