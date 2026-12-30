/**
 * Makes the mock backend slow or broken. Tests set it, and you can too, in the console:
 * `sessionStorage.setItem('property-mock-settings', '{"fail":"/buildings"}')`
 */
export interface MockSettings {
  /** The milliseconds before an answer. */
  readonly delay?: number
  /** The same for one company, by slug. */
  readonly tenantDelay?: Readonly<Record<string, number>>
  /** Requests with this text in the path fail with status 503. */
  readonly fail?: string
}

export const SETTINGS_KEY = 'property-mock-settings'

const DEFAULT_DELAY = 250

export function readSettings(storage: Storage): MockSettings {
  return JSON.parse(storage.getItem(SETTINGS_KEY) ?? '{}') as MockSettings
}

export function delayFor(settings: MockSettings, path: string): number {
  const tenant = /^\/api\/tenants\/([^/]+)/.exec(path)?.[1]
  return settings.tenantDelay?.[tenant ?? ''] ?? settings.delay ?? DEFAULT_DELAY
}
