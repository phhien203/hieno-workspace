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

    ...brandHandlers(store),
    ...buildingHandlers(store),
    ...checklistHandlers(store),
    ...inspectionHandlers(store),
  ]
}
