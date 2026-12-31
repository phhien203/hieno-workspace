import type { Keycloak, Tokens } from '../../infra/keycloak.ts'
import type { Sessions } from './sessions.ts'

/** Refresh a little early, so a token does not end on its way to the API. */
const MARGIN = 30_000

/** Gives the access token of a session, and gets a new one when it is about to end. */
export class Access {
  private readonly sessions: Sessions
  private readonly keycloak: Pick<Keycloak, 'refresh'>
  private readonly running = new Map<string, Promise<Tokens | undefined>>()

  constructor(sessions: Sessions, keycloak: Pick<Keycloak, 'refresh'>) {
    this.sessions = sessions
    this.keycloak = keycloak
  }

  /** Gives undefined when nobody is signed in. */
  async tokenOf(id: string): Promise<string | undefined> {
    const tokens = await this.sessions.read(id)
    if (!tokens) return undefined
    if (tokens.accessEndsAt - MARGIN > Date.now()) return tokens.access

    // A page sends several requests at once. They share one refresh.
    let refresh = this.running.get(id)
    if (!refresh) {
      refresh = this.refresh(id, tokens).finally(() => this.running.delete(id))
      this.running.set(id, refresh)
    }
    return (await refresh)?.access
  }

  private async refresh(id: string, old: Tokens): Promise<Tokens | undefined> {
    const tokens = await this.keycloak.refresh(old)
    if (!tokens) {
      await this.sessions.end(id)
      return undefined
    }
    // Somebody can sign out while we wait for Keycloak.
    return (await this.sessions.replace(id, tokens)) ? tokens : undefined
  }
}
