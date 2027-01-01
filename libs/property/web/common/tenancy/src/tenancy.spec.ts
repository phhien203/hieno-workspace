import { Location } from '@angular/common'
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http'
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing'
import { Component, inject } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import {
  RouteReuseStrategy,
  Router,
  RouterOutlet,
  TitleStrategy,
  provideRouter,
  withRouterConfig,
} from '@angular/router'
import { RouterTestingHarness } from '@angular/router/testing'
import type { Membership, Permission, Session } from '@property/api-contract'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  TENANT_CHOSEN,
  TenantSwitch,
  CurrentTenant,
  SessionStore,
  TenantBrand,
  TenantRouteReuse,
  TenantTitle,
  leaveGuard,
  memberGuard,
  otherTenantInterceptor,
  permissionGuard,
  signedOutInterceptor,
} from './index'

function member(
  slug: string,
  color: string,
  permissions: Permission[],
): Membership {
  return {
    tenant: {
      slug,
      name: `${slug} Ltd`,
      brand: {
        version: 1,
        logoUrl: `/${slug}.svg`,
        color,
        colorDark: color,
        colorMediumLight: color,
        colorLight: color,
      },
    },
    role: permissions.length > 1 ? 'admin' : 'inspector',
    permissions,
  }
}

const SESSION: Session = {
  user: { id: 'ada', name: 'Ada' },
  memberships: [
    member('north', '#111111', ['building.read', 'building.create']),
    member('south', '#222222', ['building.read']),
  ],
}

@Component({
  imports: [RouterOutlet],
  providers: [CurrentTenant, TenantBrand],
  template: '<router-outlet />',
})
class Company {
  readonly brand = inject(TenantBrand)
}

@Component({ template: '{{ current.tenant.name }}' })
class Page {
  readonly current = inject(CurrentTenant)
}

@Component({ template: 'Another page' })
class Other {}

const canLeave = vi.fn<() => Promise<boolean>>()

@Component({ template: 'A form' })
class Form {
  readonly canLeave = canLeave
}

async function open(url: string) {
  const harness = await RouterTestingHarness.create(url)
  return { harness, text: () => harness.fixture.nativeElement.textContent }
}

async function signIn(session = SESSION) {
  const done = TestBed.inject(SessionStore).signIn('ada')
  TestBed.inject(HttpTestingController)
    .expectOne({ method: 'POST', url: '/api/session' })
    .flush(session)
  await done
}

const pause = () => new Promise((resolve) => setTimeout(resolve))

async function answer(method: string, url: string, body: object | null) {
  await pause()
  TestBed.inject(HttpTestingController).expectOne({ method, url }).flush(body)
  await pause()
}

/** Signs in, and chooses the company north. */
async function start() {
  await signIn()
  const done = TestBed.inject(SessionStore).chooseTenant('north')
  await answer('PUT', '/api/session/tenant', null)
  await done
}

/** Opens a page of another company, as the switcher does. */
async function switchTo(url: string) {
  const done = TestBed.inject(Router).navigateByUrl(url, {
    info: TENANT_CHOSEN,
  })
  await answer('PUT', '/api/session/tenant', null)
  await done
}

const brandColor = () =>
  document.documentElement.style.getPropertyValue('--hn-color-brand')

beforeEach(() => {
  canLeave.mockReset()
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(
        withInterceptors([signedOutInterceptor, otherTenantInterceptor]),
      ),
      provideHttpClientTesting(),
      provideRouter(
        [
          {
            path: 't/:tenant',
            component: Company,
            canActivate: [memberGuard],
            children: [
              { path: 'page', component: Page, title: 'Page' },
              {
                path: 'broken',
                loadComponent: () => Promise.reject(new Error('Gone')),
              },
              { path: 'form', component: Form, canDeactivate: [leaveGuard] },
              {
                path: 'new',
                component: Page,
                canActivate: [permissionGuard('building.create')],
              },
            ],
          },
          { path: 'sign-in', component: Other },
          { path: 'no-access', component: Other },
          { path: 'select-company', component: Other },
          { path: '', pathMatch: 'full', component: Other },
        ],
        withRouterConfig({ paramsInheritanceStrategy: 'always' }),
      ),
      { provide: RouteReuseStrategy, useExisting: TenantRouteReuse },
      { provide: TitleStrategy, useExisting: TenantTitle },
    ],
  })
})

describe('access', () => {
  it('asks people to sign in, and remembers where they were going', async () => {
    await open('/t/north/page?page=2')

    expect(TestBed.inject(Router).url).toBe(
      '/sign-in?returnTo=%2Ft%2Fnorth%2Fpage%3Fpage%3D2',
    )
  })

  it('refuses people who are not members, and keeps the address', async () => {
    await start()
    const { harness, text } = await open('/sign-in')
    await harness.navigateByUrl('/t/west/page')

    expect(text()).toContain('Another page')
    expect(TestBed.inject(Location).path()).toBe('/t/west/page')
  })

  it('looks at the permissions in the company of the URL', async () => {
    await start()
    const { text } = await open('/t/north/new')
    expect(text()).toContain('north Ltd')

    await switchTo('/t/south/new')
    expect(text()).toContain('Another page')
  })
})

describe('another company', () => {
  it('gets new components, a new brand and a new title', async () => {
    await start()
    const { harness, text } = await open('/t/north/page')
    const before = harness.routeDebugElement?.componentInstance
    expect(brandColor()).toBe('#111111')
    expect(document.title).toBe('Page – north Ltd')

    await switchTo('/t/south/page')
    await harness.fixture.whenStable()

    expect(harness.routeDebugElement?.componentInstance).not.toBe(before)
    expect(text()).toContain('south Ltd')
    expect(brandColor()).toBe('#222222')
    expect(document.title).toBe('Page – south Ltd')
  })

  it('keeps the components when only the query changes', async () => {
    await start()
    const { harness } = await open('/t/north/page')
    const before = harness.routeDebugElement?.componentInstance

    await harness.navigateByUrl('/t/north/page?page=2')

    expect(harness.routeDebugElement?.componentInstance).toBe(before)
  })

  it('shows a new brand at once', async () => {
    await start()
    const { harness } = await open('/t/north/page')
    const session = TestBed.inject(SessionStore)
    const brand = session.membershipOf('north')?.tenant.brand
    if (!brand) throw new Error('No brand')

    session.setBrand('north', { ...brand, color: '#333333' })
    await harness.fixture.whenStable()

    expect(brandColor()).toBe('#333333')
  })

  it('takes its brand away with its pages', async () => {
    await start()
    const { harness } = await open('/t/north/page')
    await harness.navigateByUrl('/no-access')

    expect(brandColor()).toBe('')
  })
})

describe('the active company', () => {
  const page = () => TestBed.inject(Router).url

  it('has to be chosen first', async () => {
    await signIn()
    await open('/t/north/page')
    expect(page()).toBe('/select-company?returnTo=%2Ft%2Fnorth%2Fpage')
  })

  it('needs no choice for people with one company', async () => {
    const [north] = SESSION.memberships
    await signIn({ ...SESSION, memberships: north ? [north] : [] })
    const opened = open('/t/north/page')
    await answer('PUT', '/api/session/tenant', null)
    await opened
    expect(page()).toBe('/t/north/page')
  })

  it('does not change by a link', async () => {
    await start()
    const { harness } = await open('/t/north/page')
    await harness.navigateByUrl('/t/south/page')
    expect(page()).toBe('/select-company?returnTo=%2Ft%2Fsouth%2Fpage')
  })

  it('changes after the page before it has saved', async () => {
    await start()
    await open('/t/north/form')
    canLeave.mockResolvedValue(true)
    await switchTo('/t/south/page')
    expect(canLeave).toHaveBeenCalledOnce()
    expect(page()).toBe('/t/south/page')
  })

  it.each(['a message', 'a refused request'])(
    'changes in this tab after %s, without waiting for the page',
    async (reason) => {
      await start()
      await open('/t/north/form')
      if (reason === 'a message') {
        void TestBed.inject(TenantSwitch).follow()
      } else {
        TestBed.inject(HttpClient)
          .put('/api/tenants/north/a', {})
          .subscribe({ error: () => undefined })
        TestBed.inject(HttpTestingController)
          .expectOne('/api/tenants/north/a')
          .flush(
            { code: 'other-tenant' },
            { status: 409, statusText: 'Conflict' },
          )
      }
      await answer('GET', '/api/session', SESSION)
      await answer('GET', '/api/session/tenant', { slug: 'south' })
      expect(canLeave).not.toHaveBeenCalled()
      expect(page()).toBe('/')
    },
  )

  const SOUTH = { slug: 'south' }
  const NORTH = { slug: 'north' }
  const http = () => TestBed.inject(HttpTestingController)
  async function answerRefresh(active: object, session: Session = SESSION) {
    await answer('GET', '/api/session', session)
    await answer('GET', '/api/session/tenant', active)
  }
  const fail = (method: string, url: string) =>
    http()
      .expectOne({ method, url })
      .flush(null, { status: 503, statusText: 'No' })

  it('does not stay in the old company when people click on during a switch', async () => {
    await start()
    await open('/t/north/page')
    const router = TestBed.inject(Router)
    void router.navigateByUrl('/t/south/page', { info: TENANT_CHOSEN })
    await pause()
    await router.navigateByUrl('/t/north/new')
    expect(page()).toBe('/t/north/new')

    await answer('PUT', '/api/session/tenant', null)
    await answerRefresh(SOUTH)
    expect(page()).toBe('/')
  })

  it('does not stay in the old company when the new page cannot load', async () => {
    await start()
    await open('/t/north/page')
    const done = TestBed.inject(Router)
      .navigateByUrl('/t/south/broken', { info: TENANT_CHOSEN })
      .catch(() => undefined)
    await answer('PUT', '/api/session/tenant', null)
    await done
    expect(page()).toBe('/t/north/page')
    await vi.waitFor(() => http().expectOne('/api/session').flush(SESSION), {
      timeout: 4000,
    })
    await answer('GET', '/api/session/tenant', SOUTH)
    expect(page()).toBe('/')
  })

  it('tries again when it could not ask for the company', async () => {
    await start()
    await open('/t/north/page')
    void TestBed.inject(TenantSwitch).follow()
    await pause()
    fail('GET', '/api/session')
    await pause()
    expect(page()).toBe('/t/north/page')

    // Coming online does not wait for the next try.
    window.dispatchEvent(new Event('online'))
    await answerRefresh(SOUTH)
    expect(page()).toBe('/')
  })

  it('sends a choice also when this tab thinks that it is active', async () => {
    await start()
    await open('/t/north/page')
    const router = TestBed.inject(Router)
    const lost = router.navigateByUrl('/t/south/page', { info: TENANT_CHOSEN })
    await pause()
    fail('PUT', '/api/session/tenant')
    await lost
    expect(page()).toContain('failed=true')

    // The backend did it. This tab finds out, and the choice is still the person's.
    await answerRefresh(SOUTH)
    expect(page()).toContain('/select-company')
    await switchTo('/t/north/page')
    expect(page()).toBe('/t/north/page')
  })

  it('asks again after a message that comes while it asks', async () => {
    await start()
    await open('/t/north/page')
    const tenants = TestBed.inject(TenantSwitch)
    void tenants.follow()
    await answer('GET', '/api/session', SESSION)
    void tenants.follow()
    await answer('GET', '/api/session/tenant', NORTH)
    expect(page()).toBe('/t/north/page')
    await answerRefresh(SOUTH)
    expect(page()).toBe('/')
  })

  it('does not take an old answer after a choice in this tab', async () => {
    await start()
    const session = TestBed.inject(SessionStore)
    const refreshed = session.refresh()
    await answer('GET', '/api/session', SESSION)
    const chosen = session.chooseTenant('south')
    await answer('GET', '/api/session/tenant', NORTH)
    await answer('PUT', '/api/session/tenant', null)
    await chosen
    // The second question was also from before the end of the choice.
    await answerRefresh(NORTH)
    await answerRefresh(SOUTH)
    await refreshed
    expect(session.activeMembership()?.tenant.slug).toBe('south')
  })

  it.each([
    ['/select-company', '/'],
    ['/select-company?returnTo=%2Ft%2Fnorth', null],
    ['/no-access', '/'],
  ])('moves a tab at %s to %s', async (url, expected) => {
    await signIn()
    await open(url)
    void TestBed.inject(TenantSwitch).follow()
    await answerRefresh(SOUTH)
    expect(page()).toBe(expected ?? url)
  })

  it('does not ask about changes of a company that the person lost', async () => {
    await start()
    await open('/t/north/form')
    void TestBed.inject(TenantSwitch).follow()
    await answerRefresh({ slug: null }, { ...SESSION, memberships: [] })
    expect(canLeave).not.toHaveBeenCalled()
    expect(page()).toBe('/')
  })

  it('stays after an ordinary conflict', async () => {
    await start()
    await open('/t/north/page')
    TestBed.inject(HttpClient)
      .put('/api/tenants/north/a', {})
      .subscribe({ error: () => undefined })
    TestBed.inject(HttpTestingController)
      .expectOne('/api/tenants/north/a')
      .flush({ code: 'conflict' }, { status: 409, statusText: 'Conflict' })
    await pause()
    TestBed.inject(HttpTestingController).expectNone('/api/session')
  })
})

describe('the session', () => {
  it('ends when the backend says so', async () => {
    await start()
    await open('/t/north/page')

    TestBed.inject(HttpClient)
      .get('/api/tenants/north/buildings')
      .subscribe({ error: () => undefined })
    TestBed.inject(HttpTestingController)
      .expectOne('/api/tenants/north/buildings')
      .flush(null, { status: 401, statusText: 'Unauthorized' })
    await new Promise((resolve) => setTimeout(resolve))

    expect(TestBed.inject(SessionStore).user()).toBeUndefined()
    expect(TestBed.inject(Router).url).toBe(
      '/sign-in?returnTo=%2Ft%2Fnorth%2Fpage',
    )
  })

  it.each([
    [401, false],
    [503, true],
  ])('knows that status %i is a failure: %s', async (status, hasFailed) => {
    const session = TestBed.inject(SessionStore)
    const done = session.load()
    TestBed.inject(HttpTestingController)
      .expectOne('/api/session')
      .flush(null, { status, statusText: 'No' })
    await done

    expect(session.hasFailed()).toBe(hasFailed)
  })
})
