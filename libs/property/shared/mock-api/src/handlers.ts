import type { ActiveTenant } from '@property/api-contract'
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { problem, sessionOf } from './backend'
import { brandHandlers } from './brand-handlers'
import { buildingHandlers } from './building-handlers'
import { checklistHandlers } from './checklist-handlers'
import { USERS } from './companies'
import { inspectionHandlers } from './inspection-handlers'
import { delayFor, readSettings } from './settings'
import { MockStore } from './store'

/**
 * The mock backend. It checks the session, the company and the permission of each request, so the
 * app has to handle the same refusals as with a real one. It protects nothing: it runs in the
 * browser.
 */
export function createHandlers(storage: Storage) {
  const store = new MockStore(storage)

  return [
    http.all('*/api/*', async ({ request }) => {
      const { pathname } = new URL(request.url)
      // Before the delay: the BFF looks when a request comes in, and lets it finish after that.
      const tenant = /^\/api\/tenants\/([^/]+)/.exec(pathname)?.[1]
      const isRefused =
        store.userId !== null &&
        tenant !== undefined &&
        tenant !== encodeURIComponent(store.tenant ?? '')
      const settings = readSettings(storage)
      await delay(delayFor(settings, pathname))
      if (settings.fail && pathname.includes(settings.fail)) {
        return problem(503, 'unavailable', 'The service is not available')
      }
      return isRefused
        ? problem(409, 'other-tenant', 'You work in another company now')
        : undefined
    }),

    http.get('*/api/demo-users', () =>
      HttpResponse.json(
        USERS.map(({ id, name, description }) => ({ id, name, description })),
      ),
    ),

    http.delete('*/api/demo-data', () => {
      store.reset()
      return new HttpResponse(null, { status: 204 })
    }),

    http.get('*/api/session', () => {
      const session = sessionOf(store)
      return session
        ? HttpResponse.json(session)
        : problem(401, 'signed-out', 'Nobody is signed in')
    }),

    http.post('*/api/session', async ({ request }) => {
      const { userId } = (await request.json()) as { userId: string }
      if (!USERS.some(({ id }) => id === userId)) {
        return problem(422, 'invalid', 'There is no such user')
      }
      store.userId = userId
      return HttpResponse.json(sessionOf(store))
    }),

    http.delete('*/api/session', () => {
      store.userId = null
      return new HttpResponse(null, { status: 204 })
    }),

    http.get('*/api/session/tenant', () => {
      if (!store.userId) {
        return problem(401, 'signed-out', 'Nobody is signed in')
      }
      const active: ActiveTenant = { slug: store.tenant }
      return HttpResponse.json(active)
    }),

    http.put('*/api/session/tenant', async ({ request }) => {
      const session = sessionOf(store)
      if (!session) return problem(401, 'signed-out', 'Nobody is signed in')

      const { slug } = (await request.json()) as { slug?: unknown }
      if (typeof slug !== 'string' || !slug) {
        return problem(422, 'invalid', 'Some fields are not valid')
      }
      if (!session.memberships.some(({ tenant }) => tenant.slug === slug)) {
        return problem(403, 'forbidden', 'You are not in this company')
      }
      store.tenant = slug
      return new HttpResponse(null, { status: 204 })
    }),

    ...brandHandlers(store),
    ...buildingHandlers(store),
    ...checklistHandlers(store),
    ...inspectionHandlers(store),
  ]
}
