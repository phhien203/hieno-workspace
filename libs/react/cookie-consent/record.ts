import type { HnCookieStorage } from './browser-storage'

// The Consent Record of this file is the same as in @hieno/angular, so both can read it.

/** Something that a site stores in the browser. */
export interface HnCookieItem {
  /** Its name. A `*` stands for any text, such as in `_stat_*`. */
  readonly name: string
  readonly storage: HnCookieStorage
  /** What it is for, in words that everybody understands. */
  readonly purpose: string
  /** Who gets the data. */
  readonly provider: string
  /** How long it stays, in words. */
  readonly duration: string
}

/** Everything that a site stores for one purpose. People accept or refuse it as a whole. */
export interface HnCookieGroup {
  readonly id: string
  readonly label: string
  readonly description: string
  readonly items: readonly HnCookieItem[]
  /** Whether the site does not work without it. People cannot refuse it. */
  readonly required?: boolean
  /** Change it to ask again, such as when the purpose or a provider changes. */
  readonly version?: string | number
}

/** Where people made their choice. */
export type HnCookieSource = 'banner' | 'settings'

/** The proof of a choice. It holds nothing about the person. */
export interface HnCookieRecord {
  /** Random, and new for every choice. */
  readonly id: string
  /** When people chose, such as `2026-12-30T10:00:00.000Z`. */
  readonly time: string
  readonly source: HnCookieSource
  /** The optional groups. The fingerprint changes when the site has to ask again. */
  readonly groups: readonly {
    readonly id: string
    readonly accepted: boolean
    readonly fingerprint: string
  }[]
}

/** A short text that changes with what the group stores, but not with its language. */
function fingerprint({ items, version = '' }: HnCookieGroup): string {
  const names = items.map(({ name, storage }) => `${storage}:${name}`).sort()
  let hash = 0x811c9dc5
  for (const character of JSON.stringify([version, ...names])) {
    hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** The groups that people can refuse. */
export const optionalGroups = (groups: readonly HnCookieGroup[]) =>
  groups.filter(({ required }) => !required)

export function createRecord(
  groups: readonly HnCookieGroup[],
  accepted: readonly string[],
  source: HnCookieSource,
): HnCookieRecord {
  return {
    id: randomId(),
    time: new Date().toISOString(),
    source,
    groups: optionalGroups(groups).map((group) => ({
      id: group.id,
      accepted: accepted.includes(group.id),
      fingerprint: fingerprint(group),
    })),
  }
}

/** Reads the value of the cookie. */
export function parseRecord(text: string): HnCookieRecord | null {
  try {
    const record = JSON.parse(decodeURIComponent(text)) as HnCookieRecord
    const isValid =
      typeof record.id === 'string' &&
      !Number.isNaN(Date.parse(record.time)) &&
      record.groups.every(
        (group) =>
          typeof group.id === 'string' &&
          typeof group.accepted === 'boolean' &&
          typeof group.fingerprint === 'string',
      )
    return isValid ? record : null
  } catch {
    // There is no cookie, or something else wrote it.
    return null
  }
}

/** The answers that still count, because their group is the same as before. */
export function readAnswers(
  groups: readonly HnCookieGroup[],
  record: HnCookieRecord | null,
): ReadonlyMap<string, boolean> {
  return new Map(
    optionalGroups(groups).flatMap((group) => {
      const answer = record?.groups.find(({ id }) => id === group.id)
      return answer?.fingerprint === fingerprint(group)
        ? [[group.id, answer.accepted]]
        : []
    }),
  )
}

/** Whether the app may store the data of a group. */
export function isAllowed(
  groups: readonly HnCookieGroup[],
  answers: ReadonlyMap<string, boolean>,
  groupId: string,
): boolean {
  return (
    answers.get(groupId) === true ||
    groups.some(({ id, required }) => required === true && id === groupId)
  )
}
