'use client'
import {
  type ReactNode,
  createContext,
  use,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import { useIsomorphicLayoutEffect } from '../shared'
import {
  ConsentStore,
  type HnCookieIssue,
  type HnCookieMonitor,
  INITIAL,
} from './consent-store'
import {
  type HnCookieGroup,
  type HnCookieRecord,
  type HnCookieSource,
  isAllowed,
  optionalGroups,
  readAnswers,
} from './record'

/** What people accepted, and what an app can do with it. */
export interface HnCookieConsent {
  /** Who runs the site. */
  readonly site: string
  /** The groups of the app. */
  readonly groups: readonly HnCookieGroup[]
  /** Whether the choices have been read. Never on the server, or in the first render. */
  readonly isReady: boolean
  /** The last choice and its proof, or `null`. */
  readonly record: HnCookieRecord | null
  /** Storage that should not be there, found since the page opened. */
  readonly issues: readonly HnCookieIssue[]
  /** The ids of the optional groups that people accepted. */
  readonly accepted: readonly string[]
  /** Whether people have not answered about every optional group. */
  readonly needsChoice: boolean
  /** Whether people see the banner. */
  readonly isBannerOpen: boolean
  /** Whether the app may store the data of a group. */
  readonly has: (groupId: string) => boolean
  /** Accepts every group. */
  readonly acceptAll: (source?: HnCookieSource) => void
  /** Refuses every group that is not required. */
  readonly rejectOptional: (source?: HnCookieSource) => void
  /** Accepts these optional groups and refuses the others. */
  readonly save: (groupIds: readonly string[], source?: HnCookieSource) => void
  /**
   * Opens the banner, so that people can change their choice. When the settings are on the
   * page, focus moves to them instead.
   */
  readonly openBanner: () => void
}

/** What the banner and the settings need too. @internal */
interface ConsentContextValue {
  readonly consent: HnCookieConsent
  readonly store: ConsentStore
  readonly cookieName: string
  readonly maxAgeDays: number
  /** Whether people asked for the banner. */
  readonly wantsBanner: boolean
}

const ConsentContext = createContext<ConsentContextValue | undefined>(undefined)

/** @internal */
export function useConsentContext(): ConsentContextValue {
  const context = use(ConsentContext)
  if (!context) {
    throw new Error('Cookie consent needs an HnCookieConsentProvider around it')
  }
  return context
}

/**
 * Knows what people accepted. Ask `has()` before you load something that is not necessary. The
 * component renders again when people change their choice.
 */
export function useHnCookieConsent(): HnCookieConsent {
  return useConsentContext().consent
}

export interface HnCookieConsentProviderProps {
  /** Who runs the site, as people know it. */
  site: string
  /** Everything that the site stores, with one group for each purpose. */
  groups: readonly HnCookieGroup[]
  /** The cookie that holds the choices. */
  cookieName?: string
  /** The domain of that cookie, to share the choices with subdomains. */
  domain?: string
  /** After how many days to ask again. */
  maxAgeDays?: number
  /** Looks for storage that people did not accept. `false` turns it off. */
  monitor?: HnCookieMonitor | false
  children?: ReactNode
}

const MONITOR: HnCookieMonitor = {}

/** Knows what the app stores and what people accepted. Place it once, around the whole app. */
export function HnCookieConsentProvider({
  site,
  groups,
  cookieName = 'hn-cookie-consent',
  domain,
  maxAgeDays = 180,
  monitor = MONITOR,
  children,
}: HnCookieConsentProviderProps) {
  const settings = { groups, cookieName, domain, maxAgeDays, monitor }
  const [store] = useState(() => new ConsentStore(settings))
  const state = useSyncExternalStore(
    store.subscribe,
    store.getState,
    () => INITIAL,
  )

  useIsomorphicLayoutEffect(() => {
    store.settings = settings
  })

  // Not earlier, because the page has to be the same as on the server first.
  const interval = monitor ? (monitor.interval ?? 5000) : undefined
  useEffect(() => store.start(interval), [store, interval])

  const { isReady, record, issues, isReopened, settingsPages } = state
  const hasSettings = settingsPages.length > 0
  const context = useMemo<ConsentContextValue>(() => {
    const optional = optionalGroups(groups).map(({ id }) => id)
    const answers = readAnswers(groups, record)
    const needsChoice = isReady && answers.size < optional.length
    const save: HnCookieConsent['save'] = (groupIds, source = 'banner') =>
      store.save(groupIds, source)
    return {
      store,
      cookieName,
      maxAgeDays,
      wantsBanner: isReopened,
      consent: {
        site,
        groups,
        isReady,
        record,
        issues,
        accepted: optional.filter((id) => answers.get(id)),
        needsChoice,
        isBannerOpen: isReady && !hasSettings && (needsChoice || isReopened),
        has: (groupId) => isAllowed(groups, answers, groupId),
        acceptAll: (source) => save(optional, source),
        rejectOptional: (source) => save([], source),
        save,
        openBanner: () => store.openBanner(),
      },
    }
  }, [
    store,
    site,
    groups,
    cookieName,
    maxAgeDays,
    isReady,
    record,
    issues,
    isReopened,
    hasSettings,
  ])

  return <ConsentContext value={context}>{children}</ConsentContext>
}
