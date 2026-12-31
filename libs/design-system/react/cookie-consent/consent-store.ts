import {
  type HnCookieStorage,
  browserStorage,
  readCookie,
} from './browser-storage'
import {
  type HnCookieGroup,
  type HnCookieItem,
  type HnCookieRecord,
  type HnCookieSource,
  createRecord,
  isAllowed,
  parseRecord,
  readAnswers,
} from './record'

/** How to look for storage that people did not accept. */
export interface HnCookieMonitor {
  /** The time between two looks, in milliseconds. 5000 by default. */
  readonly interval?: number
  /** Whether to delete storage that is in no group. */
  readonly removeUnknown?: boolean
}

/** Storage that should not be there. */
export interface HnCookieIssue {
  readonly name: string
  readonly storage: HnCookieStorage
  /** `unknown` is in no group. `without-consent` is in a group that people did not accept. */
  readonly reason: 'unknown' | 'without-consent'
}

export interface ConsentSettings {
  readonly groups: readonly HnCookieGroup[]
  readonly cookieName: string
  readonly domain: string | undefined
  readonly maxAgeDays: number
  readonly monitor: HnCookieMonitor | false
}

export interface ConsentState {
  /** Whether the store has read the choices. Never on the server. */
  readonly isReady: boolean
  readonly record: HnCookieRecord | null
  readonly issues: readonly HnCookieIssue[]
  /** Whether people asked for the banner. */
  readonly isReopened: boolean
  readonly settingsPages: readonly HTMLElement[]
}

const DAY = 24 * 60 * 60

/** Before the first effect, and on the server. */
export const INITIAL: ConsentState = {
  isReady: false,
  record: null,
  issues: [],
  isReopened: false,
  settingsPages: [],
}

function matches(item: HnCookieItem, name: string): boolean {
  const parts = item.name
    .split('*')
    .map((part) => part.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&'))
  return new RegExp(`^${parts.join('.*')}$`, 's').test(name)
}

/**
 * Reads and writes the choices of people, and deletes what they did not accept. It is outside
 * React, because the storage of the browser is too.
 */
export class ConsentStore {
  private state = INITIAL
  private readonly listeners = new Set<() => void>()

  /** Whether the browser kept the last choice. People can block all cookies. */
  private isStored = true

  constructor(public settings: ConsentSettings) {}

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  readonly getState = () => this.state

  private update(change: Partial<ConsentState>) {
    this.state = { ...this.state, ...change }
    for (const listener of this.listeners) listener()
  }

  /** Reads the choices, and follows the storage until the returned function runs. */
  start(interval: number | undefined) {
    this.load()
    const onVisible = () => {
      if (!document.hidden) this.load()
    }
    document.addEventListener('visibilitychange', onVisible)
    const timer =
      interval === undefined
        ? undefined
        : setInterval(() => {
            const { monitor } = this.settings
            if (!document.hidden && monitor) this.clean(monitor)
          }, interval)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      clearInterval(timer)
    }
  }

  save(groupIds: readonly string[], source: HnCookieSource) {
    const { cookieName, domain, groups, maxAgeDays } = this.settings
    const record = createRecord(groups, groupIds, source)
    document.cookie = [
      `${cookieName}=${encodeURIComponent(JSON.stringify(record))}`,
      'path=/',
      `max-age=${maxAgeDays * DAY}`,
      'samesite=lax',
      ...(domain ? [`domain=${domain}`] : []),
      ...(document.location.protocol === 'https:' ? ['secure'] : []),
    ].join('; ')

    this.isStored = this.readRecord()?.id === record.id
    this.update({ record, isReopened: false })
    this.clean()
  }

  openBanner() {
    const settings = this.state.settingsPages.at(-1)
    if (settings) {
      settings.querySelector<HTMLElement>('input, .hn-button')?.focus()
    } else {
      this.update({ isReopened: true })
    }
  }

  /** The banner stays away while the settings are on the page. */
  registerSettings(page: HTMLElement) {
    this.update({
      isReopened: false,
      settingsPages: [...this.state.settingsPages, page],
    })
    return () =>
      this.update({
        settingsPages: this.state.settingsPages.filter(
          (other) => other !== page,
        ),
      })
  }

  private load() {
    this.clean(this.settings.monitor || undefined)
    if (!this.state.isReady) this.update({ isReady: true })
  }

  private readRecord(): HnCookieRecord | null {
    return parseRecord(readCookie(document, this.settings.cookieName))
  }

  /** Takes over a choice from another window, which can be visible at the same time. */
  private synchronize() {
    const record = this.readRecord()
    if (!record && !this.isStored) return

    this.isStored = true
    if (record?.id !== this.state.record?.id) this.update({ record })
  }

  /**
   * Deletes everything that people did not accept. Scripts can write it again until the next
   * page, so the monitor also does this, and reports what it finds.
   */
  private clean(monitor?: HnCookieMonitor) {
    this.synchronize()
    for (const [kind, storage] of Object.entries(browserStorage(document))) {
      const check = (names: string[]) => {
        for (const name of names) {
          const item = { name, storage: kind as HnCookieStorage }
          const reason = this.problem(item)
          if (!reason) continue

          if (reason === 'without-consent' || monitor?.removeUnknown) {
            storage.remove(name)
          }
          if (monitor) this.report({ ...item, reason })
        }
      }
      const names = storage.names()
      if (Array.isArray(names)) check(names)
      else void names.then(check)
    }
  }

  private problem({
    name,
    storage,
  }: Omit<HnCookieIssue, 'reason'>): HnCookieIssue['reason'] | null {
    const { cookieName, groups } = this.settings
    if (storage === 'cookie' && name === cookieName) return null

    const owners = groups.filter(({ items }) =>
      items.some((item) => item.storage === storage && matches(item, name)),
    )
    if (owners.length === 0) return 'unknown'

    const { record } = this.state
    const answers = readAnswers(groups, record)
    // People accepted the group before it changed, and have not answered again.
    const isPending = (groupId: string) =>
      !answers.has(groupId) &&
      record?.groups.find(({ id }) => id === groupId)?.accepted === true
    return owners.some(
      ({ id }) => isAllowed(groups, answers, id) || isPending(id),
    )
      ? null
      : 'without-consent'
  }

  private report(issue: HnCookieIssue) {
    const isKnown = this.state.issues.some(
      ({ name, storage }) => name === issue.name && storage === issue.storage,
    )
    if (!isKnown) this.update({ issues: [...this.state.issues, issue] })
  }
}
