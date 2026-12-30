import type {
  Building,
  BuildingInput,
  BuildingKind,
  Permission,
  Problem,
  Session,
} from '@property/api-contract'
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { PERMISSIONS, TENANTS, USERS } from './companies'
import { listBuildings } from './list-buildings'
import { delayFor, readSettings } from './settings'
import { MockStore } from './store'

const KINDS: readonly BuildingKind[] = [
  'residential',
  'office',
  'retail',
  'public',
]

function problem(status: number, code: Problem['code'], message: string) {
  return HttpResponse.json<Problem>({ code, message }, { status })
}

function sessionOf(userId: string | null): Session | undefined {
  const user = USERS.find(({ id }) => id === userId)
  if (!user) return undefined

  return {
    user: { id: user.id, name: user.name },
    memberships: TENANTS.flatMap((tenant) => {
      const role = user.roles[tenant.slug]
      return role ? [{ tenant, role, permissions: [...PERMISSIONS[role]] }] : []
    }),
  }
}

/** The fields that people can write, or undefined when one is not valid. */
function parseBuilding(body: unknown): BuildingInput | undefined {
  const input = (body ?? {}) as Partial<Record<keyof BuildingInput, unknown>>
  const text = (value: unknown, maxLength: number) => {
    const trimmed = typeof value === 'string' ? value.trim() : ''
    return trimmed.length <= maxLength ? trimmed : ''
  }
  const name = text(input.name, 80)
  const street = text(input.street, 120)
  const city = text(input.city, 80)
  const postalCode = text(input.postalCode, 5)
  const kind = KINDS.find((known) => known === input.kind)
  if (!name || !street || !city || !kind || !/^\d{5}$/.test(postalCode)) {
    return undefined
  }
  return { name, kind, street, postalCode, city }
}

/**
 * The mock backend. It checks the session, the company and the permission of each request, so the
 * app has to handle the same refusals as with a real one. It protects nothing: it runs in the
 * browser.
 */
export function createHandlers(storage: Storage) {
  const store = new MockStore(storage)

  /** Gives the reason to refuse a request about a company, or undefined. */
  function refuse(tenant: unknown, permission: Permission) {
    const session = sessionOf(store.userId)
    if (!session) return problem(401, 'signed-out', 'Sign in first')

    const membership = session.memberships.find(
      (each) => each.tenant.slug === tenant,
    )
    return membership?.permissions.includes(permission)
      ? undefined
      : problem(403, 'forbidden', 'You cannot do this in this company')
  }

  const notFound = () => problem(404, 'not-found', 'There is no such building')
  const invalid = () => problem(422, 'invalid', 'Some fields are not valid')

  return [
    http.all('*/api/*', async ({ request }) => {
      const { pathname } = new URL(request.url)
      const settings = readSettings(storage)
      await delay(delayFor(settings, pathname))
      return settings.fail && pathname.includes(settings.fail)
        ? problem(503, 'unavailable', 'The service is not available')
        : undefined
    }),

    http.get('*/api/demo-users', () =>
      HttpResponse.json(
        USERS.map(({ id, name, description }) => ({ id, name, description })),
      ),
    ),

    http.get('*/api/session', () => {
      const session = sessionOf(store.userId)
      return session
        ? HttpResponse.json(session)
        : problem(401, 'signed-out', 'Nobody is signed in')
    }),

    http.post('*/api/session', async ({ request }) => {
      const { userId } = (await request.json()) as { userId: string }
      const session = sessionOf(userId)
      if (!session) return problem(422, 'invalid', 'There is no such user')

      store.userId = userId
      return HttpResponse.json(session)
    }),

    http.delete('*/api/session', () => {
      store.userId = null
      return new HttpResponse(null, { status: 204 })
    }),

    http.get('*/api/tenants/:tenant/buildings', ({ params, request }) => {
      const refusal = refuse(params['tenant'], 'building.read')
      if (refusal) return refusal

      const { searchParams } = new URL(request.url)
      return HttpResponse.json(
        listBuildings(
          store.buildingsOf(String(params['tenant'])),
          searchParams,
        ),
      )
    }),

    http.post(
      '*/api/tenants/:tenant/buildings',
      async ({ params, request }) => {
        const refusal = refuse(params['tenant'], 'building.create')
        if (refusal) return refusal

        const input = parseBuilding(await request.json())
        if (!input) return invalid()

        const building: Building = {
          ...input,
          id: crypto.randomUUID(),
          lastInspectedOn: null,
        }
        store.saveBuilding(String(params['tenant']), building)
        return HttpResponse.json(building, { status: 201 })
      },
    ),

    http.get('*/api/tenants/:tenant/buildings/:id', ({ params }) => {
      const refusal = refuse(params['tenant'], 'building.read')
      if (refusal) return refusal

      const building = store
        .buildingsOf(String(params['tenant']))
        .find(({ id }) => id === params['id'])
      return building ? HttpResponse.json(building) : notFound()
    }),

    http.put(
      '*/api/tenants/:tenant/buildings/:id',
      async ({ params, request }) => {
        const refusal = refuse(params['tenant'], 'building.update')
        if (refusal) return refusal

        const tenant = String(params['tenant'])
        const current = store
          .buildingsOf(tenant)
          .find(({ id }) => id === params['id'])
        if (!current) return notFound()

        const input = parseBuilding(await request.json())
        if (!input) return invalid()

        const building: Building = { ...current, ...input }
        store.saveBuilding(tenant, building)
        return HttpResponse.json(building)
      },
    ),
  ]
}
