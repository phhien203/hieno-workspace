'use client'
import { createContext, use } from 'react'
import { useIsomorphicLayoutEffect } from '../shared'

/**
 * What a group gives to its options.
 *
 * @internal
 */
export interface Group {
  /** The name of options without their own. */
  readonly name: string | undefined
  /** The name of radio buttons, which cannot work without one. */
  readonly radioName: string
  readonly isRequired: boolean
  /** Tells the group that it has a radio button. Returns a function that takes it back. */
  readonly addRadio: () => () => void
  /** Checks the group again, because an option changed without an event. */
  readonly refresh: () => void
}

/** @internal */
export const GroupContext = createContext<Group | undefined>(undefined)

/**
 * The group that an option is in. The group follows the state of the option.
 *
 * @internal
 */
export function useGroup(
  checked: boolean | undefined,
  disabled: boolean | undefined,
): Group | undefined {
  const group = use(GroupContext)
  const refresh = group?.refresh
  useIsomorphicLayoutEffect(() => refresh?.(), [refresh, checked, disabled])
  return group
}
