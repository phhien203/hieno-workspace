'use client'
import { useEffect, useRef, useState } from 'react'

/** How long people see that the code was copied, in milliseconds. */
const COPIED_DURATION = 4000

/**
 * How long the text is away before it comes back, in milliseconds. Screen readers say only
 * what changes, so they would skip the same text.
 */
const REPEAT_DELAY = 200

type Result = 'copied' | 'failed'

async function write(text: string): Promise<Result> {
  try {
    // Without HTTPS, there is no clipboard, and this fails too.
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}

/** Copies a text, and knows for a moment how that went. @internal */
export function useCopy() {
  const [result, setResult] = useState<Result>()
  // Also in state, but two presses can follow each other before React renders.
  const latest = useRef<Result>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const isMounted = useRef(false)
  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
      clearTimeout(timer.current)
    }
  }, [])

  const show = (next: Result | undefined) => {
    latest.current = next
    setResult(next)
    if (next === 'copied') {
      timer.current = setTimeout(() => show(undefined), COPIED_DURATION)
    }
  }

  const copy = async (text: string) => {
    const next = await write(text)
    if (!isMounted.current) return
    clearTimeout(timer.current)
    if (latest.current) {
      show(undefined)
      timer.current = setTimeout(() => show(next), REPEAT_DELAY)
    } else {
      show(next)
    }
  }

  return { result, copy }
}
