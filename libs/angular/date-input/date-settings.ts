import {
  InjectionToken,
  LOCALE_ID,
  type Provider,
  type Signal,
  computed,
  inject,
} from '@angular/core'

/** How an app writes dates. */
export interface HnDateSettings {
  /**
   * The order and separators of a date, with `D` or `DD`, `M` or `MM`, and `YYYY`. People
   * can always type other separators.
   */
  readonly format: string
  /** The language of the calendar, such as `sv`. By default the `LOCALE_ID` of the app. */
  readonly locale: string
  /** From 0, which is Sunday, to 6. */
  readonly firstDayOfWeek: number
}

const HN_DATE_SETTINGS = new InjectionToken<() => Partial<HnDateSettings>>(
  'HN_DATE_SETTINGS',
  { factory: () => () => ({}) },
)

/**
 * Sets the format, language and first day of the week for every date in an app, route or
 * component. Settings that are left out stay the same. Pass a function that reads a signal
 * when the language can change while the app runs.
 */
export function hnProvideDateSettings(
  settings: Partial<HnDateSettings> | (() => Partial<HnDateSettings>),
): Provider {
  return {
    provide: HN_DATE_SETTINGS,
    useValue: typeof settings === 'function' ? settings : () => settings,
  }
}

export function injectDateSettings(): Signal<HnDateSettings> {
  const locale = inject(LOCALE_ID)
  const read = inject(HN_DATE_SETTINGS)
  return computed(() => ({
    format: 'D.M.YYYY',
    locale,
    firstDayOfWeek: 1,
    ...read(),
  }))
}
