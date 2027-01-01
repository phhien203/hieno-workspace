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
import { beforeEach, describe, expect, it } from 'vitest'
import {
  CurrentTenant,
  SessionStore,
  TenantBrand,
  TenantRouteReuse,
  TenantTitle,
  memberGuard,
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

async function open(url: string) {
  const harness = await RouterTestingHarness.create(url)
  return { harness, text: () => harness.fixture.nativeElement.textContent }
}

async function signIn() {
  const done = TestBed.inject(SessionStore).signIn('ada')
  TestBed.inject(HttpTestingController)
    .expectOne({ method: 'POST', url: '/api/session' })
    .flush(SESSION)
  await done
}

const brandColor = () =>
  document.documentElement.style.getPropertyValue('--hn-color-brand')

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([signedOutInterceptor])),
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
                path: 'new',
                component: Page,
                canActivate: [permissionGuard('building.create')],
              },
            ],
          },
          { path: 'sign-in', component: Other },
          { path: 'no-access', component: Other },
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
    await signIn()
    const { harness, text } = await open('/sign-in')
    await harness.navigateByUrl('/t/west/page')

    expect(text()).toContain('Another page')
    expect(TestBed.inject(Location).path()).toBe('/t/west/page')
  })

  it('looks at the permissions in the company of the URL', async () => {
    await signIn()
    const { harness, text } = await open('/t/north/new')
    expect(text()).toContain('north Ltd')

    await harness.navigateByUrl('/t/south/new')
    expect(text()).toContain('Another page')
  })
})

describe('another company', () => {
  it('gets new components, a new brand and a new title', async () => {
    await signIn()
    const { harness, text } = await open('/t/north/page')
    const before = harness.routeDebugElement?.componentInstance
    expect(brandColor()).toBe('#111111')
    expect(document.title).toBe('Page – north Ltd')

    await harness.navigateByUrl('/t/south/page')

    expect(harness.routeDebugElement?.componentInstance).not.toBe(before)
    expect(text()).toContain('south Ltd')
    expect(brandColor()).toBe('#222222')
    expect(document.title).toBe('Page – south Ltd')
  })

  it('keeps the components when only the query changes', async () => {
    await signIn()
    const { harness } = await open('/t/north/page')
    const before = harness.routeDebugElement?.componentInstance

    await harness.navigateByUrl('/t/north/page?page=2')

    expect(harness.routeDebugElement?.componentInstance).toBe(before)
  })

  it('shows a new brand at once', async () => {
    await signIn()
    const { harness } = await open('/t/north/page')
    const session = TestBed.inject(SessionStore)
    const brand = session.membershipOf('north')?.tenant.brand
    if (!brand) throw new Error('No brand')

    session.setBrand('north', { ...brand, color: '#333333' })
    await harness.fixture.whenStable()

    expect(brandColor()).toBe('#333333')
  })

  it('takes its brand away with its pages', async () => {
    await signIn()
    const { harness } = await open('/t/north/page')
    await harness.navigateByUrl('/no-access')

    expect(brandColor()).toBe('')
  })
})

describe('the session', () => {
  it('ends when the backend says so', async () => {
    await signIn()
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
