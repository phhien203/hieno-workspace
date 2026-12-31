import { act, cleanup, render } from '@testing-library/react'
import { useEffect } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { browserStorage } from './browser-storage'
import {
  type HnCookieConsent,
  HnCookieConsentProvider,
  type HnCookieConsentProviderProps,
  type HnCookieGroup,
  useHnCookieConsent,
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
async function visit(config: Partial<HnCookieConsentProviderProps> = {}) {
  cleanup()
  let latest: HnCookieConsent | undefined
  const renders: HnCookieConsent[] = []
  function Probe() {
    const consent = useHnCookieConsent()
    useEffect(() => {
      latest = consent
      renders.push(consent)
    }, [consent])
    return null
  }
  const app = (props: typeof config) => (
    <HnCookieConsentProvider site="Library" groups={GROUPS} {...props}>
      <Probe />
    </HnCookieConsentProvider>
  )
  const { rerender } = render(app(config))
  await act(() => Promise.resolve())
  return {
    now: () => latest as HnCookieConsent,
    do: (action: (consent: HnCookieConsent) => void) =>
      act(() => action(latest as HnCookieConsent)),
    renders,
    change: (props: typeof config) => rerender(app(props)),
  }
}

const wait = (time: number) =>
  act(() => vi.advanceTimersByTimeAsync(time).then(() => undefined))

beforeEach(() => {
  for (const cookie of document.cookie.split('; ')) {
    document.cookie = `${cookie.split('=')[0]}=; max-age=0; path=/`
  }
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => vi.useRealTimers())

describe('useHnCookieConsent', () => {
  it('allows only what is necessary until people choose', async () => {
    const { now } = await visit()
    expect(now().has('necessary')).toBe(true)
    expect(now().has('statistics')).toBe(false)
    expect(now().has('unknown')).toBe(false)
    expect(now().needsChoice).toBe(true)
    expect(now().record).toBeNull()
    expect(document.cookie).toBe('')
  })

  it('has no consent on the server, and in the first render', async () => {
    const page = await visit()
    page.do((consent) => consent.acceptAll())
    const seen: unknown[] = []
    function Probe() {
      const { has, isReady, needsChoice } = useHnCookieConsent()
      seen.push([isReady, needsChoice, has('necessary'), has('statistics')])
      return null
    }
    const app = (
      <HnCookieConsentProvider site="Library" groups={GROUPS}>
        <Probe />
      </HnCookieConsentProvider>
    )
    renderToString(app)
    render(app)
    expect(seen[0]).toEqual([false, false, true, false])
    expect(seen[1]).toEqual([false, false, true, false])
    expect(seen.at(-1)).toEqual([true, false, true, true])
  })

  it('remembers a choice until the next visit, in the format of @hieno/angular', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-30T10:00:00Z') })
    const page = await visit()
    page.do((consent) => consent.save(['statistics', 'unknown'], 'settings'))
    expect(page.now().has('statistics')).toBe(true)
    expect(page.now().has('chat')).toBe(false)

    const record = {
      id: expect.stringMatching(/^[\da-f]{32}$/),
      time: '2026-12-30T10:00:00.000Z',
      source: 'settings',
      // The fingerprints are those of @hieno/angular for the same groups.
      groups: [
        { id: 'statistics', accepted: true, fingerprint: 'trfcit' },
        { id: 'chat', accepted: false, fingerprint: '1mkc86e' },
      ],
    }
    const [name, value = ''] = document.cookie.split('=')
    expect(name).toBe(COOKIE)
    expect(JSON.parse(decodeURIComponent(value))).toEqual(record)

    const next = await visit()
    expect(next.now().record).toEqual(record)
    expect(next.now().accepted).toEqual(['statistics'])
    expect(next.now().needsChoice).toBe(false)
  })

  it('accepts or refuses all optional groups', async () => {
    const page = await visit()
    page.do((consent) => consent.acceptAll())
    expect(page.now().accepted).toEqual(['statistics', 'chat'])
    page.do((consent) => consent.rejectOptional())
    expect(page.now().accepted).toEqual([])
    expect(page.now().needsChoice).toBe(false)
  })

  it('asks again about a group that has changed, and keeps the other answers', async () => {
    const page = await visit()
    page.do((consent) => consent.acceptAll())
    const [necessary, statistics, chat] = GROUPS as [
      HnCookieGroup,
      HnCookieGroup,
      HnCookieGroup,
    ]

    // Another text is not another purpose.
    page.change({
      groups: [necessary, { ...statistics, label: 'Tilastot' }, chat],
    })
    expect(page.now().needsChoice).toBe(false)
    expect(page.now().groups[1]?.label).toBe('Tilastot')

    page.change({ groups: [necessary, { ...statistics, version: 2 }, chat] })
    expect(page.now().needsChoice).toBe(true)
    expect(page.now().has('statistics')).toBe(false)
    expect(page.now().has('chat')).toBe(true)

    const extended = await visit({
      groups: [necessary, statistics, { ...chat, items: statistics.items }],
    })
    expect(extended.now().has('statistics')).toBe(true)
    expect(extended.now().has('chat')).toBe(false)
  })

  it.each(['no JSON', '%', '{}', 'null', '{"groups":3}'])(
    'asks again when the cookie holds %s',
    async (value) => {
      document.cookie = `${COOKIE}=${value}; path=/`
      const { now } = await visit()
      expect(now().needsChoice).toBe(true)
      expect(now().record).toBeNull()
    },
  )

  it('asks nothing when every group is necessary', async () => {
    const { now } = await visit({ groups: GROUPS.slice(0, 1) })
    expect(now().needsChoice).toBe(false)
  })

  it('deletes what belongs to a group when people take back their consent', async () => {
    const page = await visit()
    page.do((consent) => consent.acceptAll())
    document.cookie = '_stat_1=a; path=/'
    document.cookie = 'session=b; path=/'
    localStorage.setItem('visits', '1')
    sessionStorage.setItem('chat', 'Hello')

    page.do((consent) => consent.save(['chat']))
    expect(document.cookie).toContain('session=b')
    expect(document.cookie).not.toContain('_stat_1')
    expect(localStorage.getItem('visits')).toBeNull()
    expect(sessionStorage.getItem('chat')).toBe('Hello')
  })

  it('finds storage that it does not know or that people refused', async () => {
    vi.useFakeTimers()
    const page = await visit({ monitor: { interval: 1000 } })
    page.do((consent) => consent.save(['chat']))
    document.cookie = '_stat_1=a; path=/'
    document.cookie = 'surprise=b; path=/'
    sessionStorage.setItem('chat', 'Hello')
    expect(page.now().issues).toEqual([])

    await wait(1000)
    expect(page.now().issues).toEqual([
      { name: '_stat_1', storage: 'cookie', reason: 'without-consent' },
      { name: 'surprise', storage: 'cookie', reason: 'unknown' },
    ])
    expect(document.cookie).not.toContain('_stat_1')
    expect(document.cookie).toContain('surprise')

    await wait(3000)
    expect(page.now().issues).toHaveLength(2)
  })

  it('deletes unknown storage when the app wants that', async () => {
    vi.useFakeTimers()
    await visit({ monitor: { interval: 1000, removeUnknown: true } })
    localStorage.setItem('surprise', '1')
    await wait(1000)
    expect(localStorage.getItem('surprise')).toBeNull()
  })

  it('does not look at the storage when the app does not want that', async () => {
    vi.useFakeTimers()
    const { now } = await visit({ monitor: false })
    localStorage.setItem('surprise', '1')
    await wait(60_000)
    expect(now().issues).toEqual([])
  })

  it('does not delete what people accepted in another window', async () => {
    vi.useFakeTimers()
    const page = await visit({ monitor: { interval: 1000 } })
    page.do((consent) => consent.acceptAll())
    const accepted = document.cookie
    page.do((consent) => consent.rejectOptional())
    // Both windows are visible, so the browser tells this one nothing.
    document.cookie = `${accepted}; path=/`
    localStorage.setItem('visits', '1')
    await wait(1000)
    expect(localStorage.getItem('visits')).toBe('1')
    expect(page.now().has('statistics')).toBe(true)
  })

  it('keeps a choice for the visit when the browser refuses cookies', async () => {
    vi.useFakeTimers()
    const page = await visit({
      cookieName: '__Secure-consent',
      monitor: { interval: 1000 },
    })
    page.do((consent) => consent.acceptAll())
    expect(document.cookie).toBe('')
    await wait(1000)
    expect(page.now().has('statistics')).toBe(true)
    expect(page.now().needsChoice).toBe(false)
  })

  it('does not render again when people come back and nothing changed', async () => {
    const page = await visit()
    page.do((consent) => consent.acceptAll())
    const count = page.renders.length
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(page.renders).toHaveLength(count)
  })

  it('keeps accepted data while it asks again about a changed group', async () => {
    const page = await visit()
    page.do((consent) => consent.acceptAll())
    localStorage.setItem('visits', '1')

    const changed = await visit({
      groups: GROUPS.map((group) => ({ ...group, version: 2 })),
    })
    expect(changed.now().has('statistics')).toBe(false)
    expect(localStorage.getItem('visits')).toBe('1')
    expect(changed.now().issues).toEqual([])

    changed.do((consent) => consent.rejectOptional())
    expect(localStorage.getItem('visits')).toBeNull()
  })

  it('reports what it deletes when the page opens', async () => {
    localStorage.setItem('visits', '1')
    const { now } = await visit()
    expect(localStorage.getItem('visits')).toBeNull()
    expect(now().issues).toEqual([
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
