'use client'
import { type Ref, useCallback, useEffect, useLayoutEffect } from 'react'

/** One ref that sets several. @internal */
export function useMergedRefs<Element>(
  ...refs: (Ref<Element> | undefined)[]
): (element: Element | null) => void {
  return useCallback((element: Element | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(element)
      else if (ref) ref.current = element
    }
    // The refs themselves are the dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refs)
}

/** `useLayoutEffect`, without a warning on the server. @internal */
export const useIsomorphicLayoutEffect =
  typeof document === 'undefined' ? useEffect : useLayoutEffect
