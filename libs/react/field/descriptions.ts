'use client'
import { useCallback, useState } from 'react'
import { cx } from '../shared'

/**
 * The texts that describe a group. `HnHelperText` and `HnFieldError` add themselves with
 * `describe`, after the ids of the app.
 *
 * @internal
 */
export function useDescriptions(own: string | undefined) {
  const [ids, setIds] = useState<readonly string[]>([])
  const describe = useCallback((id: string) => {
    setIds((last) => [...last, id])
    return () => setIds((last) => last.filter((other) => other !== id))
  }, [])
  return { describe, describedBy: cx(own, ...ids) || undefined }
}
