import { effect, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { browserStorage } from './browser-storage'
import {
  HnCookieConsent,
  type HnCookieConsentConfig,
  type HnCookieGroup,
  hnProvideCookieConsent,
} from './index'

const COOKIE = 'hn-cookie-consent'
const GROUPS: HnCookieGroup[] = [
  {
    id: 'necessary',
    label: 'Necessary',
    description: 'The site needs them.',
    required: true,
    items: [
      {
        name: 'session',
        storage: 'cookie',
        purpose: 'Login',
        provider: 'Library',
        duration: '1 day',
      },
    ],
  },
  {
    id: 'statistics',
    label: 'Statistics',
    description: 'We count visits.',
    items: [
      {
        name: '_stat_*',
        storage: 'cookie',
        purpose: 'Visits',
        provider: 'Counter',
        duration: '1 year',
      },
      {
        name: 'visits',
        storage: 'localStorage',
        purpose: 'Visits',
        provider: 'Counter',
        duration: 'Until deleted',
      },
    ],
  },
  {
    id: 'chat',
    label: 'Chat',
    description: 'We remember your chat.',
    items: [
      {
        name: 'chat',
        storage: 'sessionStorage',
        purpose: 'Chat',
        provider: 'Library',
        duration: 'Until the browser closes',
      },
    ],
  },
]

/** A new visit. The storage of the browser stays. */
async function visit(config: Partial<HnCookieConsentConfig> = {}) {
  TestBed.resetTestingModule()
  TestBed.configureTestingModule({
    providers: [
      hnProvideCookieConsent({ site: 'Library', groups: GROUPS, ...config }),
    ],
  })
  const consent = TestBed.inject(HnCookieConsent)
  TestBed.tick()
  await Promise.resolve()
  return consent
}

const clear = () => {
  for (const cookie of document.cookie.split('; ')) {
    document.cookie = `${cookie.split('=')[0]}=; max-age=0; path=/`
  }
  localStorage.clear()
  sessionStorage.clear()
}

beforeEach(clear)
afterEach(() => vi.useRealTimers())

describe('HnCookieConsent', () => {
  it('allows only what is necessary until people choose', async () => {
    const consent = await visit()

    expect(consent.has('necessary')).toBe(true)
    expect(consent.has('statistics')).toBe(false)
    expect(consent.has('unknown')).toBe(false)
    expect(consent.needsChoice()).toBe(true)
    expect(consent.record()).toBeNull()
    expect(document.cookie).toBe('')
  })

  it('has no consent before the first render, as on the server', () => {
    document.cookie = `${COOKIE}=; path=/`
    TestBed.configureTestingModule({
      providers: [hnProvideCookieConsent({ site: 'Library', groups: GROUPS })],
    })
    const consent = TestBed.inject(HnCookieConsent)

    expect(consent.isReady()).toBe(false)
    expect(consent.has('necessary')).toBe(true)
    expect(consent.has('statistics')).toBe(false)
    expect(consent.needsChoice()).toBe(false)
  })

  it('remembers a choice until the next visit, with a record of it', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-30T10:00:00Z') })
    const consent = await visit()
    consent.save(['statistics', 'unknown'], 'settings')
    expect(consent.has('statistics')).toBe(true)
    expect(consent.has('chat')).toBe(false)
    expect(consent.needsChoice()).toBe(false)

    const next = await visit()
    expect(next.has('statistics')).toBe(true)
    expect(next.has('chat')).toBe(false)
    expect(next.needsChoice()).toBe(false)
    expect(next.record()).toEqual({
      id: expect.stringMatching(/^[\da-f]{32}$/),
      time: '2026-12-30T10:00:00.000Z',
      source: 'settings',
      groups: [
        { id: 'statistics', accepted: true, fingerprint: expect.any(String) },
        { id: 'chat', accepted: false, fingerprint: expect.any(String) },
      ],
    })
  })

  it('accepts or refuses all optional groups', async () => {
    const consent = await visit()
    consent.acceptAll()
    expect(consent.accepted()).toEqual(['statistics', 'chat'])

    consent.rejectOptional()
    expect(consent.accepted()).toEqual([])
    expect(consent.needsChoice()).toBe(false)
  })

  it('asks again about a group that has changed, and keeps the other answers', async () => {
    const consent = await visit()
    consent.acceptAll()
    const [necessary, statistics, chat] = GROUPS as [
      HnCookieGroup,
      HnCookieGroup,
      HnCookieGroup,
    ]

    // Another text is not another purpose.
    const translated = await visit({
      groups: [necessary, { ...statistics, label: 'Tilastot' }, chat],
    })
    expect(translated.needsChoice()).toBe(false)

    const changed = await visit({
      groups: [necessary, { ...statistics, version: 2 }, chat],
    })
    expect(changed.needsChoice()).toBe(true)
    expect(changed.has('statistics')).toBe(false)
    expect(changed.has('chat')).toBe(true)

    const extended = await visit({
      groups: [necessary, statistics, { ...chat, items: statistics.items }],
    })
    expect(extended.has('statistics')).toBe(true)
    expect(extended.has('chat')).toBe(false)
  })

  it.each(['no JSON', '%', '{}', 'null', '{"groups":3}'])(
    'asks again when the cookie holds %s',
    async (value) => {
      document.cookie = `${COOKIE}=${value}; path=/`
      const consent = await visit()

      expect(consent.needsChoice()).toBe(true)
      expect(consent.record()).toBeNull()
    },
  )

  it('asks nothing when every group is necessary', async () => {
    const consent = await visit({ groups: GROUPS.slice(0, 1) })

    expect(consent.needsChoice()).toBe(false)
  })

  it('follows groups that change with the language', async () => {
    const label = signal('Statistics')
    const consent = await visit({
      groups: () => [{ ...(GROUPS[1] as HnCookieGroup), label: label() }],
    })
    label.set('Tilastot')

    expect(consent.groups()[0]?.label).toBe('Tilastot')
  })

  it('deletes what belongs to a group when people take back their consent', async () => {
    const consent = await visit()
    consent.acceptAll()
    document.cookie = '_stat_1=a; path=/'
    document.cookie = 'session=b; path=/'
    localStorage.setItem('visits', '1')
    sessionStorage.setItem('chat', 'Hello')

    consent.save(['chat'])
    expect(document.cookie).toContain('session=b')
    expect(document.cookie).not.toContain('_stat_1')
    expect(localStorage.getItem('visits')).toBeNull()
    expect(sessionStorage.getItem('chat')).toBe('Hello')
  })

  it('finds storage that it does not know or that people refused', async () => {
    vi.useFakeTimers()
    const consent = await visit({ monitor: { interval: 1000 } })
    consent.save(['chat'])
    document.cookie = '_stat_1=a; path=/'
    document.cookie = 'surprise=b; path=/'
    sessionStorage.setItem('chat', 'Hello')
    expect(consent.issues()).toEqual([])

    await vi.advanceTimersByTimeAsync(1000)
    expect(consent.issues()).toEqual([
      { name: '_stat_1', storage: 'cookie', reason: 'without-consent' },
      { name: 'surprise', storage: 'cookie', reason: 'unknown' },
    ])
    expect(document.cookie).not.toContain('_stat_1')
    expect(document.cookie).toContain('surprise')

    await vi.advanceTimersByTimeAsync(3000)
    expect(consent.issues()).toHaveLength(2)
  })

  it('deletes unknown storage when the app wants that', async () => {
    vi.useFakeTimers()
    await visit({ monitor: { interval: 1000, removeUnknown: true } })
    localStorage.setItem('surprise', '1')
    await vi.advanceTimersByTimeAsync(1000)

    expect(localStorage.getItem('surprise')).toBeNull()
  })

  it('does not look at the storage when the app does not want that', async () => {
    vi.useFakeTimers()
    const consent = await visit({ monitor: false })
    localStorage.setItem('surprise', '1')
    await vi.advanceTimersByTimeAsync(60_000)

    expect(consent.issues()).toEqual([])
  })

  it('follows a choice in another tab', async () => {
    const consent = await visit()
    consent.acceptAll()
    const cookie = document.cookie
    consent.rejectOptional()
    document.cookie = `${cookie}; path=/`
    document.dispatchEvent(new Event('visibilitychange'))

    expect(consent.has('statistics')).toBe(true)
  })

  it('does not delete what people accepted in another window', async () => {
    vi.useFakeTimers()
    const consent = await visit({ monitor: { interval: 1000 } })
    consent.acceptAll()
    const accepted = document.cookie
    consent.rejectOptional()
    // Both windows are visible, so the browser tells this one nothing.
    document.cookie = `${accepted}; path=/`
    localStorage.setItem('visits', '1')
    await vi.advanceTimersByTimeAsync(1000)

    expect(localStorage.getItem('visits')).toBe('1')
    expect(consent.has('statistics')).toBe(true)
  })

  it('keeps a choice for the visit when the browser refuses cookies', async () => {
    vi.useFakeTimers()
    const consent = await visit({
      cookieName: '__Secure-consent',
      monitor: { interval: 1000 },
    })
    consent.acceptAll()
    expect(document.cookie).toBe('')
    await vi.advanceTimersByTimeAsync(1000)

    expect(consent.has('statistics')).toBe(true)
    expect(consent.needsChoice()).toBe(false)
  })

  it('reports a choice only once', async () => {
    const consent = await visit()
    consent.acceptAll()
    const statistics: boolean[] = []
    const records: unknown[] = []
    TestBed.runInInjectionContext(() => {
      effect(() => statistics.push(consent.has('statistics')))
      effect(() => records.push(consent.record()))
    })
    TestBed.tick()
    document.dispatchEvent(new Event('visibilitychange'))
    TestBed.tick()
    expect(records).toHaveLength(1)

    consent.save(['statistics'])
    TestBed.tick()
    expect(records).toHaveLength(2)
    expect(statistics).toEqual([true])
  })

  it('keeps accepted data while it asks again about a changed group', async () => {
    const consent = await visit()
    consent.acceptAll()
    localStorage.setItem('visits', '1')
    const groups = GROUPS.map((group) => ({ ...group, version: 2 }))

    const changed = await visit({ groups })
    expect(changed.has('statistics')).toBe(false)
    expect(localStorage.getItem('visits')).toBe('1')
    expect(changed.issues()).toEqual([])

    changed.rejectOptional()
    expect(localStorage.getItem('visits')).toBeNull()
  })

  it('reports what it deletes when the page opens', async () => {
    localStorage.setItem('visits', '1')
    const consent = await visit()

    expect(localStorage.getItem('visits')).toBeNull()
    expect(consent.issues()).toEqual([
      { name: 'visits', storage: 'localStorage', reason: 'without-consent' },
    ])
  })

  it('also deletes secure and partitioned cookies', () => {
    const written: string[] = []
    const fake = {
      location: { hostname: 'example.com', pathname: '/', protocol: 'https:' },
      set cookie(text: string) {
        written.push(text)
      },
    }
    browserStorage(fake as unknown as Document).cookie.remove('__Host-a')

    expect(written).toContain('__Host-a=; max-age=0; path=/; secure')
    expect(written).toContain(
      '__Host-a=; max-age=0; path=/; secure; partitioned',
    )
  })
})
