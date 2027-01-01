import type { ActiveTenant, Session } from '@property/api-contract'
import { HttpProblem } from '@property/http-server'
import express, { Router } from 'express'
import { z } from 'zod'
import type { Access } from '../../common/session/access.ts'
import type { Sessions } from '../../common/session/sessions.ts'
import { signedIn, signedOut } from '../../common/session/signed-in.ts'
import { apiUnavailable, callApi } from '../../infra/api.ts'

const Choice = z.object({ slug: z.string().min(1).max(200) })

/** The company that a session works in. All tabs of a browser share it, like the session. */
export function tenantRoutes(
  apiUrl: URL,
  sessions: Sessions,
  access: Access,
): Router {
  const router = Router()

  router.get('/session/tenant', async (request, response) => {
    const { id } = await signedIn(request, access)
    response.set('cache-control', 'no-store')
    response.json({
      slug: (await sessions.tenantOf(id)) ?? null,
    } satisfies ActiveTenant)
  })

  router.put(
    '/session/tenant',
    express.json({ limit: '1kb' }),
    async (request, response) => {
      const { id, token } = await signedIn(request, access)
      const choice = Choice.safeParse(request.body)
      if (!choice.success) {
        throw new HttpProblem(422, 'invalid', 'Some fields are not valid')
      }
      const { slug } = choice.data
      // The API checks each request too. This only keeps people out of a place without an exit.
      const answer = await callApi(new URL('/api/session', apiUrl), {
        token,
        requestId: String(request.id),
      })
      if (!answer.ok) throw apiUnavailable(new Error(`API: ${answer.status}`))
      const { memberships } = (await answer.json()) as Session
      if (!memberships.some(({ tenant }) => tenant.slug === slug)) {
        throw new HttpProblem(403, 'forbidden', 'You are not in this company')
      }
      if (!(await sessions.chooseTenant(id, slug))) throw signedOut()
      response.status(204).end()
    },
  )

  return router
}
