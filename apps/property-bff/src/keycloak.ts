import { HttpProblem } from '@property/http-server'
import * as oidc from 'openid-client'

/** The times are in milliseconds, as in `Date.now()`. */
export interface Tokens {
  readonly access: string
  readonly accessEndsAt: number
  readonly refresh: string
  readonly refreshEndsAt: number
}

/** What we have to remember between the start and the end of signing in. */
export interface SignInChecks {
  readonly state: string
  readonly nonce: string
  readonly verifier: string
}

export interface KeycloakSettings {
  readonly issuer: URL
  readonly clientId: string
  readonly clientSecret: string
  readonly callback: URL
}

export type Keycloak = ReturnType<typeof createKeycloak>

export function createKeycloak(settings: KeycloakSettings) {
  const { issuer, clientId, clientSecret, callback } = settings
  let found: Promise<oidc.Configuration> | undefined

  /** Asks Keycloak for its addresses once. When that fails, the next request tries again. */
  function configuration(): Promise<oidc.Configuration> {
    found ??= oidc
      .discovery(
        issuer,
        clientId,
        undefined,
        oidc.ClientSecretPost(clientSecret),
        {
          timeout: 5,
          // Only for a developer's computer.
          execute:
            issuer.protocol === 'http:' && issuer.hostname === 'localhost'
              ? [oidc.allowInsecureRequests]
              : [],
        },
      )
      .catch((error) => {
        found = undefined
        throw unavailable(error)
      })
    return found
  }

  return {
    /** The page where people sign in, and what `finish` needs after that. */
    async start(): Promise<{ page: URL; checks: SignInChecks }> {
      const config = await configuration()
      const checks = {
        state: oidc.randomState(),
        nonce: oidc.randomNonce(),
        verifier: oidc.randomPKCECodeVerifier(),
      }
      const page = oidc.buildAuthorizationUrl(config, {
        redirect_uri: callback.href,
        scope: 'openid profile',
        state: checks.state,
        nonce: checks.nonce,
        code_challenge: await oidc.calculatePKCECodeChallenge(checks.verifier),
        code_challenge_method: 'S256',
      })
      return { page, checks }
    },

    /** Changes the code in the address, which works once, for tokens. */
    async finish(search: string, checks: SignInChecks): Promise<Tokens> {
      const current = new URL(callback)
      current.search = search
      return toTokens(
        await oidc.authorizationCodeGrant(await configuration(), current, {
          expectedState: checks.state,
          expectedNonce: checks.nonce,
          pkceCodeVerifier: checks.verifier,
          idTokenExpected: true,
        }),
      )
    },

    /** Gives undefined when Keycloak has ended the session. */
    async refresh({ refresh }: Tokens): Promise<Tokens | undefined> {
      const config = await configuration()
      try {
        return toTokens(await oidc.refreshTokenGrant(config, refresh), refresh)
      } catch (error) {
        if (isEnded(error)) return undefined
        throw unavailable(error)
      }
    },

    /** Ends the session in Keycloak too. Without this, signing in again needs no password. */
    async signOut({ refresh }: Tokens): Promise<void> {
      const { end_session_endpoint: address } = (
        await configuration()
      ).serverMetadata()
      if (!address) throw unavailable(new Error('No address to sign out'))

      const response = await fetch(address, {
        method: 'POST',
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refresh,
        }),
        redirect: 'error',
        signal: AbortSignal.timeout(5_000),
      }).catch((error) => {
        throw unavailable(error)
      })
      if (response.ok) return

      const { error } = (await response.json().catch(() => ({}))) as {
        error?: string
      }
      // It has ended already.
      if (error !== 'invalid_grant') {
        throw unavailable(new Error(`Keycloak: ${response.status} ${error}`))
      }
    },
  }
}

const isEnded = (error: unknown) =>
  error instanceof oidc.ResponseBodyError && error.error === 'invalid_grant'

const unavailable = (cause: unknown) =>
  new HttpProblem(503, 'unavailable', 'We cannot reach the sign-in service', {
    cause,
  })

function toTokens(
  answer: oidc.TokenEndpointResponse,
  oldRefresh?: string,
): Tokens {
  const refresh = answer.refresh_token ?? oldRefresh
  const refreshSeconds = answer['refresh_expires_in']
  if (!refresh || !answer.expires_in || typeof refreshSeconds !== 'number') {
    throw unavailable(new Error('Keycloak gave no complete set of tokens'))
  }
  return {
    access: answer.access_token,
    accessEndsAt: Date.now() + answer.expires_in * 1000,
    refresh,
    refreshEndsAt: Date.now() + refreshSeconds * 1000,
  }
}
