import { DOCUMENT } from '@angular/common'
import {
  DestroyRef,
  Injectable,
  InjectionToken,
  NgZone,
  type Provider,
  type Signal,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core'
import {
  type HnCookieStorage,
  browserStorage,
  readCookie,
} from './browser-storage'

/** Something that a site stores in the browser. */
export interface HnCookieItem {
  /** Its name. A `*` stands for any text, such as in `_stat_*`. */
  readonly name: string
  readonly storage: HnCookieStorage
  /** What it is for, in words that everybody understands. */
  readonly purpose: string
  /** Who gets the data. */
  readonly provider: string
  /** How long it stays, in words. */
  readonly duration: string
}

/** Everything that a site stores for one purpose. People accept or refuse it as a whole. */
export interface HnCookieGroup {
  readonly id: string
  readonly label: string
  readonly description: string
  readonly items: readonly HnCookieItem[]
  /** Whether the site does not work without it. People cannot refuse it. */
  readonly required?: boolean
  /** Change it to ask again, such as when the purpose or a provider changes. */
  readonly version?: string | number
}

/** How to look for storage that people did not accept. */
export interface HnCookieMonitor {
  /** The time between two looks, in milliseconds. 5000 by default. */
  readonly interval?: number
  /** Whether to delete storage that is in no group. */
  readonly removeUnknown?: boolean
}

/** What an app says about its cookies. */
export interface HnCookieConsentConfig {
  /** Who runs the site, as people know it. */
  readonly site: string | (() => string)
  /** Pass a function that reads a signal when the language can change while the app runs. */
  readonly groups: readonly HnCookieGroup[] | (() => readonly HnCookieGroup[])
  /** The cookie that holds the choices. `hn-cookie-consent` by default. */
  readonly cookieName?: string
  /** The domain of that cookie, to share the choices with subdomains. */
  readonly domain?: string
  /** After how many days to ask again. 180 by default. */
  readonly maxAgeDays?: number
  /** Looks for storage that people did not accept. On by default. */
  readonly monitor?: HnCookieMonitor | false
}

/** Where people made their choice. */
export type HnCookieSource = 'banner' | 'settings'

/** The proof of a choice. It holds nothing about the person. */
export interface HnCookieRecord {
  /** Random, and new for every choice. */
  readonly id: string
  /** When people chose, such as `2026-12-30T10:00:00.000Z`. */
  readonly time: string
  readonly source: HnCookieSource
  /** The optional groups. The fingerprint changes when the site has to ask again. */
  readonly groups: readonly {
    readonly id: string
    readonly accepted: boolean
    readonly fingerprint: string
  }[]
}

/** Storage that should not be there. */
export interface HnCookieIssue {
  readonly name: string
  readonly storage: HnCookieStorage
  /** `unknown` is in no group. `without-consent` is in a group that people did not accept. */
  readonly reason: 'unknown' | 'without-consent'
}

export const HN_COOKIE_CONSENT_CONFIG =
  new InjectionToken<HnCookieConsentConfig>('HN_COOKIE_CONSENT_CONFIG')

/** Tells `HnCookieConsent` what the app stores. Use it once, in the providers of the app. */
export function hnProvideCookieConsent(
  config: HnCookieConsentConfig,
): Provider {
  return [
    { provide: HN_COOKIE_CONSENT_CONFIG, useValue: config },
    HnCookieConsent,
  ]
}

const DAY = 24 * 60 * 60

const read = <T>(value: T | (() => T)): T =>
  typeof value === 'function' ? (value as () => T)() : value

/** A short text that changes with what the group stores, but not with its language. */
function fingerprint({ items, version = '' }: HnCookieGroup): string {
  const names = items.map(({ name, storage }) => `${storage}:${name}`).sort()
  let hash = 0x811c9dc5
  for (const character of JSON.stringify([version, ...names])) {
    hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function parseRecord(text: string): HnCookieRecord | null {
  try {
    const record = JSON.parse(decodeURIComponent(text)) as HnCookieRecord
    const isValid =
      typeof record.id === 'string' &&
      !Number.isNaN(Date.parse(record.time)) &&
      record.groups.every(
        (group) =>
          typeof group.id === 'string' &&
          typeof group.accepted === 'boolean' &&
          typeof group.fingerprint === 'string',
      )
    return isValid ? record : null
  } catch {
    // There is no cookie, or something else wrote it.
    return null
  }
}

function matches(item: HnCookieItem, name: string): boolean {
  const parts = item.name
    .split('*')
    .map((part) => part.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&'))
  return new RegExp(`^${parts.join('.*')}$`, 's').test(name)
}

const isSameList = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((item, index) => item === b[index])

/**
 * Knows what people accepted. Ask `has()` before you load something that is not necessary.
 *
 * @import import { HnCookieConsent } from '@hieno/angular/cookie-consent'
 */
@Injectable()
export class HnCookieConsent {
  private readonly config = inject(HN_COOKIE_CONSENT_CONFIG)
  private readonly document = inject(DOCUMENT)

  /** @internal */
  readonly cookieName = this.config.cookieName ?? 'hn-cookie-consent'
  /** @internal */
  readonly maxAgeDays = this.config.maxAgeDays ?? 180

  /** @internal */
  readonly site = computed(() => read(this.config.site))
  /** The groups of the app. */
  readonly groups = computed(() => read(this.config.groups))

  private readonly saved = signal<HnCookieRecord | null>(null)
  private readonly found = signal<readonly HnCookieIssue[]>([])

  private readonly hasLoaded = signal(false)

  /** Whether the service has read the choices. Never on the server. */
  readonly isReady = this.hasLoaded.asReadonly()

  /** The last choice and its proof, or `null`. */
  readonly record = this.saved.asReadonly()

  /** Storage that should not be there, found since the page opened. */
  readonly issues = this.found.asReadonly()

  /** The answers that still count, because their group is the same as before. */
  private readonly answers = computed(() => {
    const groups = this.saved()?.groups ?? []
    return new Map(
      this.optionalGroups().flatMap((group) => {
        const answer = groups.find(({ id }) => id === group.id)
        return answer?.fingerprint === fingerprint(group)
          ? [[group.id, answer.accepted]]
          : []
      }),
    )
  })

  /** The ids of the optional groups that people accepted. */
  readonly accepted = computed(
    () =>
      this.optionalGroups()
        .map(({ id }) => id)
        .filter((id) => this.answers().get(id)),
    { equal: isSameList },
  )

  /** Whether people have not answered about every optional group. */
  readonly needsChoice = computed(
    () => this.isReady() && this.answers().size < this.optionalGroups().length,
  )

  private readonly isReopened = signal(false)
  private readonly settingsPages = signal<readonly HTMLElement[]>([])
  private readonly permissions = new Map<string, Signal<boolean>>()

  /** Whether the browser kept the last choice. People can block all cookies. */
  private isStored = true

  /** @internal Whether people asked for the banner. */
  readonly wantsBanner = this.isReopened.asReadonly()

  /** Whether people see the banner. */
  readonly isBannerOpen = computed(
    () =>
      this.isReady() &&
      this.settingsPages().length === 0 &&
      (this.needsChoice() || this.isReopened()),
  )

  constructor() {
    const { document } = this
    const destroyRef = inject(DestroyRef)
    const zone = inject(NgZone)

    // Not earlier, because the page has to be the same as on the server first.
    afterNextRender(() => {
      this.load()
      const onVisible = () => {
        if (!document.hidden) this.load()
      }
      document.addEventListener('visibilitychange', onVisible)
      destroyRef.onDestroy(() =>
        document.removeEventListener('visibilitychange', onVisible),
      )

      const { monitor = {} } = this.config
      if (!monitor) return
      zone.runOutsideAngular(() => {
        const timer = setInterval(() => {
          if (!document.hidden) this.clean(monitor)
        }, monitor.interval ?? 5000)
        destroyRef.onDestroy(() => clearInterval(timer))
      })
    })
  }

  /**
   * Whether the app may store the data of a group. It is a signal, so a template or an
   * `effect` runs again when people change their choice.
   */
  has(groupId: string): boolean {
    // One signal for each group, so that a choice about another one changes nothing here.
    let permission = this.permissions.get(groupId)
    if (!permission) {
      permission = computed(
        () =>
          this.accepted().includes(groupId) ||
          this.groups().some(({ id, required }) => required && id === groupId),
      )
      this.permissions.set(groupId, permission)
    }
    return permission()
  }

  /** Accepts every group. */
  acceptAll(source: HnCookieSource = 'banner') {
    this.save(
      this.optionalGroups().map(({ id }) => id),
      source,
    )
  }

  /** Refuses every group that is not required. */
  rejectOptional(source: HnCookieSource = 'banner') {
    this.save([], source)
  }

  /** Accepts these optional groups and refuses the others. */
  save(groupIds: readonly string[], source: HnCookieSource = 'banner') {
    const record: HnCookieRecord = {
      id: randomId(),
      time: new Date().toISOString(),
      source,
      groups: this.optionalGroups().map((group) => ({
        id: group.id,
        accepted: groupIds.includes(group.id),
        fingerprint: fingerprint(group),
      })),
    }
    const { domain } = this.config
    this.document.cookie = [
      `${this.cookieName}=${encodeURIComponent(JSON.stringify(record))}`,
      'path=/',
      `max-age=${this.maxAgeDays * DAY}`,
      'samesite=lax',
      ...(domain ? [`domain=${domain}`] : []),
      ...(this.document.location.protocol === 'https:' ? ['secure'] : []),
    ].join('; ')

    this.isStored = this.readRecord()?.id === record.id
    this.saved.set(record)
    this.isReopened.set(false)
    this.clean()
  }

  /**
   * Opens the banner, so that people can change their choice. When the settings are on the
   * page, focus moves to them instead.
   */
  openBanner() {
    const settings = this.settingsPages().at(-1)
    if (settings) {
      settings.querySelector<HTMLElement>('input, .hn-button')?.focus()
    } else {
      this.isReopened.set(true)
    }
  }

  /** @internal The banner stays away while the settings are on the page. */
  registerSettings(settings: HTMLElement, destroyRef: DestroyRef) {
    this.isReopened.set(false)
    this.settingsPages.update((pages) => [...pages, settings])
    destroyRef.onDestroy(() =>
      this.settingsPages.update((pages) =>
        pages.filter((page) => page !== settings),
      ),
    )
  }

  private optionalGroups(): HnCookieGroup[] {
    return this.groups().filter(({ required }) => !required)
  }

  private load() {
    this.clean(
      this.config.monitor === false ? undefined : (this.config.monitor ?? {}),
    )
    this.hasLoaded.set(true)
  }

  private readRecord(): HnCookieRecord | null {
    return parseRecord(readCookie(this.document, this.cookieName))
  }

  /** Takes over a choice from another window, which can be visible at the same time. */
  private synchronize() {
    const record = this.readRecord()
    if (!record && !this.isStored) return

    this.isStored = true
    if (record?.id !== this.saved()?.id) this.saved.set(record)
  }

  /**
   * Deletes everything that people did not accept. Scripts can write it again until the next
   * page, so the monitor also does this, and reports what it finds.
   */
  private clean(monitor?: HnCookieMonitor) {
    this.synchronize()
    const storages = Object.entries(browserStorage(this.document))
    for (const [kind, storage] of storages) {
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
    if (storage === 'cookie' && name === this.cookieName) return null

    const owners = this.groups().filter(({ items }) =>
      items.some((item) => item.storage === storage && matches(item, name)),
    )
    if (owners.length === 0) return 'unknown'
    const isAllowed = owners.some(
      ({ id }) => this.has(id) || this.isPending(id),
    )
    return isAllowed ? null : 'without-consent'
  }

  /** Whether people accepted a group before it changed, and have not answered again. */
  private isPending(groupId: string): boolean {
    const answer = this.saved()?.groups.find(({ id }) => id === groupId)
    return answer?.accepted === true && !this.answers().has(groupId)
  }

  private report(issue: HnCookieIssue) {
    const isKnown = this.found().some(
      ({ name, storage }) => name === issue.name && storage === issue.storage,
    )
    if (!isKnown) this.found.update((issues) => [...issues, issue])
  }
}
