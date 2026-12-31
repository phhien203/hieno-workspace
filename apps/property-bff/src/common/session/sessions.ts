import { createHash, randomBytes } from 'node:crypto'
import type { Tokens } from '../../infra/keycloak.ts'
import { seal, unseal } from './seal.ts'
import type { Storage } from '../../infra/valkey-storage.ts'

/**
 * The tokens of people who are signed in. The browser has only the id of the session. The storage
 * has only a hash of that id and encrypted tokens, so a copy of it is of no use to anybody.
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
  replace(id: string, tokens: Tokens): Promise<boolean> {
    const place = placeOf(id)
    return this.storage.replace(
      place,
      this.sealed(place, tokens),
      lifeOf(tokens),
    )
  }

  end(id: string): Promise<void> {
    return this.storage.remove(placeOf(id))
  }

  private sealed(place: string, tokens: Tokens): string {
    return seal(this.key, place, JSON.stringify(tokens))
  }
}

const placeOf = (id: string) =>
  `property:session:${createHash('sha256').update(id).digest('base64url')}`

/** As long as the refresh token. Without a good one, the session is of no use. */
const lifeOf = ({ refreshEndsAt }: Tokens) =>
  Math.max(1, Math.floor((refreshEndsAt - Date.now()) / 1000))
