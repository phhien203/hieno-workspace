import { createHash, randomBytes } from 'node:crypto'
import type { Tokens } from '../../infra/keycloak.ts'
import { seal, unseal } from './seal.ts'
import type { Storage } from '../../infra/valkey-storage.ts'

/**
 * The tokens of people who are signed in, and the company that they work in. The browser has only
 * the id of the session. The storage has a hash of that id, and the rest is encrypted, so a copy of
 * it is of no use to anybody.
 */
export class Sessions {
  private readonly storage: Storage
  private readonly key: Buffer

  constructor(storage: Storage, key: Buffer) {
    this.storage = storage
    this.key = key
  }

  /** Always gives a new id, so nobody can choose the id of somebody else's session. */
  async start(tokens: Tokens): Promise<string> {
    const id = randomBytes(32).toString('base64url')
    const place = placeOf(id)
    await this.storage.add(place, this.sealed(place, tokens), lifeOf(tokens))
    return id
  }

  async read(id: string): Promise<Tokens | undefined> {
    const place = placeOf(id)
    const sealed = await this.storage.get(place)
    const text = sealed && unseal(this.key, place, sealed)
    return text ? (JSON.parse(text) as Tokens) : undefined
  }

  /** Gives false when the session ended in the meantime. It does not come back then. */
  async replace(id: string, tokens: Tokens): Promise<boolean> {
    const place = placeOf(id)
    const life = lifeOf(tokens)
    await this.storage.extend(tenantPlaceOf(id), life)
    return this.storage.replace(place, this.sealed(place, tokens), life)
  }

  async end(id: string): Promise<void> {
    await this.storage.remove(placeOf(id), tenantPlaceOf(id))
  }

  /** The slug of the company that the person works in, or undefined before they choose one. */
  async tenantOf(id: string): Promise<string | undefined> {
    const place = tenantPlaceOf(id)
    const sealed = await this.storage.get(place)
    return sealed ? unseal(this.key, place, sealed) : undefined
  }

  /** Gives false when the session has ended. */
  async chooseTenant(id: string, slug: string): Promise<boolean> {
    const tokens = await this.read(id)
    if (!tokens) return false

    const place = tenantPlaceOf(id)
    await this.storage.add(place, seal(this.key, place, slug), lifeOf(tokens))
    // A refresh or a sign-out can happen in the meantime. The choice lives as long as the session.
    const latest = await this.read(id)
    if (latest) await this.storage.extend(place, lifeOf(latest))
    else await this.storage.remove(place)
    return latest !== undefined
  }

  private sealed(place: string, tokens: Tokens): string {
    return seal(this.key, place, JSON.stringify(tokens))
  }
}

const hashOf = (id: string) =>
  createHash('sha256').update(id).digest('base64url')

const placeOf = (id: string) => `property:session:${hashOf(id)}`

/** Apart from the tokens, so a refresh at the same time cannot undo the choice of a company. */
const tenantPlaceOf = (id: string) => `property:session-tenant:${hashOf(id)}`

/** As long as the refresh token. Without a good one, the session is of no use. */
const lifeOf = ({ refreshEndsAt }: Tokens) =>
  Math.max(1, Math.floor((refreshEndsAt - Date.now()) / 1000))
