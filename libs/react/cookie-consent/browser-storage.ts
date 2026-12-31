/** Where a site keeps data in the browser. */
export type HnCookieStorage =
  'cookie' | 'localStorage' | 'sessionStorage' | 'indexedDB' | 'cacheStorage'

interface Storage {
  /** The names of what is there now. */
  names(): string[] | Promise<string[]>
  remove(name: string): void
}

function cookies(document: Document): Record<string, string> {
  return Object.fromEntries(
    document.cookie
      .split('; ')
      .filter(Boolean)
      .map((cookie) => {
        const index = cookie.indexOf('=')
        return [cookie.slice(0, Math.max(0, index)), cookie.slice(index + 1)]
      }),
  )
}

/** The value of a cookie, or an empty text. */
export function readCookie(document: Document, name: string): string {
  return cookies(document)[name] ?? ''
}

/** A script sees only the name of a cookie, so this tries every place where it can be. */
function removeCookie(document: Document, name: string) {
  const { hostname, pathname, protocol } = document.location
  const labels = hostname.split('.')
  const domains = [
    '',
    ...labels.map((_, index) => `; domain=${labels.slice(index).join('.')}`),
  ]
  const folders = pathname.split('/').filter(Boolean)
  const paths = [
    '/',
    ...folders.flatMap((_, index) => {
      const path = `/${folders.slice(0, index + 1).join('/')}`
      return [path, `${path}/`]
    }),
  ]
  // The browser ignores a change to some cookies without these.
  const attributes =
    protocol === 'https:' ? ['; secure', '; secure; partitioned'] : ['']
  for (const domain of domains) {
    for (const path of paths) {
      for (const attribute of attributes) {
        document.cookie = `${name}=; max-age=0; path=${path}${domain}${attribute}`
      }
    }
  }
}

/** What a script can read and delete in this browser. */
export function browserStorage(
  document: Document,
): Record<HnCookieStorage, Storage> {
  const window = document.defaultView as Window & typeof globalThis
  // The browser can refuse access to each of them.
  const safely = <T>(read: () => T, otherwise: T): T => {
    try {
      return read()
    } catch {
      return otherwise
    }
  }
  const webStorage = (kind: 'localStorage' | 'sessionStorage'): Storage => ({
    names: () => safely(() => Object.keys(window[kind]), []),
    remove: (name) => safely(() => window[kind].removeItem(name), undefined),
  })

  return {
    cookie: {
      names: () => Object.keys(cookies(document)),
      remove: (name) => removeCookie(document, name),
    },
    localStorage: webStorage('localStorage'),
    sessionStorage: webStorage('sessionStorage'),
    indexedDB: {
      names: async () => {
        try {
          const databases = await window.indexedDB.databases()
          return databases.flatMap(({ name }) => name ?? [])
        } catch {
          return []
        }
      },
      remove: (name) =>
        safely(() => void window.indexedDB.deleteDatabase(name), undefined),
    },
    cacheStorage: {
      names: async () => {
        try {
          return await window.caches.keys()
        } catch {
          return []
        }
      },
      remove: (name) =>
        safely(
          () => void window.caches.delete(name).catch(() => undefined),
          undefined,
        ),
    },
  }
}
