import { HttpProblem } from '@property/http-server'
import type { RequestHandler } from 'express'
import { type JWTPayload, createRemoteJWKSet, errors, jwtVerify } from 'jose'

/** Who a token is about. Keycloak knows this, and nothing about companies. */
export interface Person {
  readonly subject: string
  readonly name: string
}

/** Gives undefined when the token is not good. */
export type TokenReader = (token: string) => Promise<Person | undefined>

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      person: Person
    }
  }
}

/** Accepts only access tokens that this Keycloak realm made for this API. */
export function createTokenReader(issuer: string): TokenReader {
  const keys = createRemoteJWKSet(
    new URL(`${issuer}/protocol/openid-connect/certs`),
  )
  return async (token) => {
    let payload: JWTPayload
    try {
      ;({ payload } = await jwtVerify(token, keys, {
        issuer,
        audience: 'property-api',
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp'],
      }))
    } catch (error) {
      if (isAboutToken(error)) return undefined
      throw new HttpProblem(503, 'unavailable', 'We cannot check who you are', {
        cause: error,
      })
    }
    // Keycloak signs its other tokens with the same key.
    if (payload['typ'] !== 'Bearer' || !payload.sub) return undefined

    const name = payload['name'] ?? payload['preferred_username']
    return { subject: payload.sub, name: typeof name === 'string' ? name : '' }
  }
}

/** Without the keys of Keycloak, we do not know whether the token is good. */
function isAboutToken(error: unknown): boolean {
  return (
    error instanceof errors.JOSEError &&
    // The generic error is for an answer from Keycloak other than 200.
    error.code !== 'ERR_JOSE_GENERIC' &&
    !(error instanceof errors.JWKSTimeout) &&
    !(error instanceof errors.JWKSInvalid)
  )
}

export function requirePerson(read: TokenReader): RequestHandler {
  return async (request, _response, next) => {
    const [, token] =
      /^Bearer ([\w.~+/-]+=*)$/i.exec(request.get('authorization') ?? '') ?? []
    const person = token ? await read(token) : undefined
    if (!person) throw new HttpProblem(401, 'signed-out', 'Sign in first')

    request.person = person
    next()
  }
}
