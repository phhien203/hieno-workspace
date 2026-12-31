import { Router } from 'express'
import { sessionCookie, signInCookie } from '../../common/session/cookies.ts'
import type { Keycloak, SignInChecks } from '../../infra/keycloak.ts'
import { seal, unseal } from '../../common/session/seal.ts'
import type { Sessions } from '../../common/session/sessions.ts'

interface SignIn {
  readonly checks: SignInChecks
  readonly returnTo: string
  /** A session that this browser had already. */
  readonly oldId?: string
}

export interface AuthParts {
  readonly publicUrl: URL
  readonly key: Buffer
  readonly keycloak: Keycloak
  readonly sessions: Sessions
}

/** The two addresses that the browser opens as pages. */
export function authRoutes({ publicUrl, key, keycloak, sessions }: AuthParts) {
  const router = Router()
  const failed = (returnTo: string) =>
    `/sign-in?${new URLSearchParams({ failed: 'true', returnTo })}`

  router.get('/login', async (request, response) => {
    const returnTo = pathIn(publicUrl, request.query['returnTo'])
    try {
      const { page, checks } = await keycloak.start()
      const oldId = sessionCookie.read(request)
      const signIn: SignIn = { checks, returnTo, ...(oldId && { oldId }) }
      signInCookie.set(response, seal(key, 'sign-in', JSON.stringify(signIn)))
      response.redirect(page.href)
    } catch (error) {
      request.log.error({ err: error }, 'sign-in did not start')
      response.redirect(failed(returnTo))
    }
  })

  router.get('/callback', async (request, response) => {
    const sealed = signInCookie.read(request)
    const text = sealed && unseal(key, 'sign-in', sealed)
    signInCookie.clear(response)
    // People opened this address again, or took too long.
    if (!text) {
      response.redirect('/')
      return
    }

    const { checks, returnTo, oldId } = JSON.parse(text) as SignIn
    try {
      const { search } = new URL(request.originalUrl, publicUrl)
      const tokens = await keycloak.finish(search, checks)
      if (oldId) await sessions.end(oldId)
      sessionCookie.set(response, await sessions.start(tokens))
      response.redirect(returnTo)
    } catch (error) {
      request.log.warn({ err: error }, 'sign-in did not finish')
      response.redirect(failed(returnTo))
    }
  })

  return router
}

/** Only a page of this app, so a link to us cannot send people to another site. */
export function pathIn(publicUrl: URL, wanted: unknown): string {
  if (typeof wanted !== 'string' || !URL.canParse(wanted, publicUrl.href))
    return '/'

  const { origin, pathname, search, hash } = new URL(wanted, publicUrl)
  // A path such as `//other.site` is an address on another site.
  return origin === publicUrl.origin && !pathname.startsWith('//')
    ? pathname + search + hash
    : '/'
}
