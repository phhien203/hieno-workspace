import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'
import type { HnCookieStorage } from './browser-storage'

/** The built-in texts of `hn-cookie-banner` and `hn-cookie-settings`. */
export interface HnCookieConsentTexts {
  readonly heading: (site: string) => string
  /**
   * What people need to know before they choose: the labels of the optional groups, and who
   * else gets the data.
   */
  readonly introduction: (
    site: string,
    purposes: readonly string[],
    providers: readonly string[],
  ) => string
  /** The button that shows the groups. */
  readonly choose: string
  readonly acceptAll: string
  readonly acceptSelected: string
  readonly rejectOptional: string
  /** What people read after a choice. */
  readonly saved: string
  /** When people chose, on the settings page. */
  readonly chosen: (time: Date) => string
  readonly notChosen: string
  /** Next to the label of a group that people cannot refuse. */
  readonly required: string
  /** The group for the cookie that holds the choices, if the app has no required group. */
  readonly necessary: string
  readonly necessaryDescription: string
  /** What the cookie that holds the choices is for, and how long it stays. */
  readonly ownPurpose: string
  readonly days: (count: number) => string
  /** The button that shows what is in a group. */
  readonly items: (group: string, count: number) => string
  /** The columns of the table of a group. */
  readonly name: string
  readonly storage: string
  readonly purpose: string
  readonly provider: string
  readonly duration: string
  /** The kinds of storage. */
  readonly storages: Readonly<Record<HnCookieStorage, string>>
}

const list = (words: readonly string[]) =>
  new Intl.ListFormat('en').format(words)

const ENGLISH: HnCookieConsentTexts = {
  heading: (site) => `${site} uses cookies`,
  introduction: (site, purposes, providers) =>
    [
      `${site} stores some data in this browser because the site does not work without it.`,
      purposes.length > 0 &&
        `If you accept, it also stores and reads data for these purposes: ${list(purposes)}.`,
      providers.length > 0 && `Some of the data goes to ${list(providers)}.`,
      purposes.length > 0 &&
        'You can change your choice or take it back at any time.',
    ]
      .filter(Boolean)
      .join(' '),
  choose: 'Choose cookies',
  acceptAll: 'Accept all cookies',
  acceptSelected: 'Accept selected cookies',
  rejectOptional: 'Accept only necessary cookies',
  saved: 'Your choices are saved',
  chosen: (time) =>
    `You made your choices on ${time.toLocaleDateString('en-GB', { dateStyle: 'long' })}.`,
  notChosen: 'You have not chosen yet. Only necessary cookies are in use.',
  required: 'Always in use',
  necessary: 'Necessary',
  necessaryDescription: 'The site does not work without them.',
  ownPurpose: 'Remembers your choices about cookies',
  days: (count) => (count === 1 ? '1 day' : `${count} days`),
  items: (group, count) => `${group}: list of cookies (${count})`,
  name: 'Name',
  storage: 'Kind',
  purpose: 'Purpose',
  provider: 'Provider',
  duration: 'Duration',
  storages: {
    cookie: 'Cookie',
    localStorage: 'Local storage',
    sessionStorage: 'Session storage',
    indexedDB: 'Database',
    cacheStorage: 'Cache',
  },
}

export const HN_COOKIE_CONSENT_TEXTS = new InjectionToken<
  () => HnCookieConsentTexts
>('HN_COOKIE_CONSENT_TEXTS', { factory: () => () => ENGLISH })

/**
 * Replaces built-in texts of every banner and settings page in an app, route or component. Texts that are left out
 * stay in English. Pass a function that reads a signal when the language can change while the
 * app runs.
 */
export function hnProvideCookieConsentTexts(
  texts: Partial<HnCookieConsentTexts> | (() => Partial<HnCookieConsentTexts>),
): Provider {
  return hnProvideTexts(HN_COOKIE_CONSENT_TEXTS, ENGLISH, texts)
}
