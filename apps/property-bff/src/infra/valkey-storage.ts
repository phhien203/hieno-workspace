import type { createClient } from 'redis'

/** Texts that go away after some seconds. */
export interface Storage {
  get(key: string): Promise<string | null>
  add(key: string, value: string, seconds: number): Promise<void>
  /** Gives false, and stores nothing, when the key has gone away. */
  replace(key: string, value: string, seconds: number): Promise<boolean>
  /** Makes a text stay for this long from now. It does nothing when the key has gone away. */
  extend(key: string, seconds: number): Promise<void>
  /** Removes all of them, or none when it fails. */
  remove(...keys: string[]): Promise<void>
}

type Valkey = Pick<
  ReturnType<typeof createClient>,
  'get' | 'set' | 'expire' | 'del'
>

export function valkeyStorage(valkey: Valkey): Storage {
  const expiration = (value: number) => ({ type: 'EX', value }) as const
  return {
    get: (key) => valkey.get(key),
    async add(key, value, seconds) {
      await valkey.set(key, value, { expiration: expiration(seconds) })
    },
    async replace(key, value, seconds) {
      const answer = await valkey.set(key, value, {
        condition: 'XX',
        expiration: expiration(seconds),
      })
      return answer !== null
    },
    async extend(key, seconds) {
      await valkey.expire(key, seconds)
    },
    async remove(...keys) {
      await valkey.del(keys)
    },
  }
}
