import type { RequestHandler } from 'express'
import { sessionCookie } from '../../common/session/cookies.ts'
import type { Sessions } from '../../common/session/sessions.ts'
import type { Keycloak } from '../../infra/keycloak.ts'

export function signOut(
  sessions: Sessions,
  keycloak: Pick<Keycloak, 'signOut'>,
): RequestHandler {
  return async (request, response) => {
    const id = sessionCookie.read(request)
    const tokens = id && (await sessions.read(id))
    if (id && tokens) {
      // First Keycloak: when it fails, people are still signed in, and see that.
      await keycloak.signOut(tokens)
      await sessions.end(id)
    }
    sessionCookie.clear(response)
    response.status(204).end()
  }
}
