'use client'
import { type ReactNode, createContext, use, useMemo } from 'react'

/** How an app writes dates. */
export interface HnDateSettings {
  /**
   * The order and separators of a date, with `D` or `DD`, `M` or `MM`, and `YYYY`. People
   * can always type other separators.
   */
  readonly format: string
  /** The language of the calendar, such as `sv`. */
  readonly locale: string
  /** From 0, which is Sunday, to 6. */
  readonly firstDayOfWeek: number
}

const DateSettingsContext = createContext<HnDateSettings>({
  format: 'D.M.YYYY',
  // Not the language of the browser, because the server does not know it.
  locale: 'en-US',
  firstDayOfWeek: 1,
})

export interface HnDateSettingsProviderProps {
  /** The settings to change. The others stay the same. */
  settings: Partial<HnDateSettings>
  children?: ReactNode
}

/** Sets the format, language and first day of the week for every date inside it. */
export function HnDateSettingsProvider({
  settings,
  children,
}: HnDateSettingsProviderProps) {
  const outer = use(DateSettingsContext)
  const { format, locale, firstDayOfWeek } = { ...outer, ...settings }
  const value = useMemo(
    () => ({ format, locale, firstDayOfWeek }),
    [format, locale, firstDayOfWeek],
  )
  return <DateSettingsContext value={value}>{children}</DateSettingsContext>
}

/** @internal */
export function useDateSettings(): HnDateSettings {
  return use(DateSettingsContext)
}
