import type { CookieOptions, Request, Response } from 'express'

// With this start of the name, browsers accept a cookie only from this host, over a safe
// connection. `localhost` counts as safe in Chrome and Firefox.
const SESSION = '__Host-property-session'
const SIGN_IN = '__Host-property-sign-in'

const OPTIONS = {
  httpOnly: true,
  secure: true,
  path: '/',
} as const satisfies CookieOptions

function read({ headers }: Request, name: string): string | undefined {
  return headers.cookie
    ?.split(/; */)
    .find((each) => each.startsWith(`${name}=`))
    ?.slice(name.length + 1)
}

/** The id of the session. Other sites cannot make the browser send it. */
export const sessionCookie = {
  read: (request: Request) => read(request, SESSION),
  set: (response: Response, id: string) =>
    response.cookie(SESSION, id, { ...OPTIONS, sameSite: 'strict' }),
  clear: (response: Response) =>
    response.clearCookie(SESSION, { ...OPTIONS, sameSite: 'strict' }),
}

/** What we remember during a sign-in. It is `lax`, because people come back from another site. */
export const signInCookie = {
  read: (request: Request) => read(request, SIGN_IN),
  set: (response: Response, value: string) =>
    response.cookie(SIGN_IN, value, {
      ...OPTIONS,
      sameSite: 'lax',
      maxAge: 10 * 60_000,
    }),
  clear: (response: Response) =>
    response.clearCookie(SIGN_IN, { ...OPTIONS, sameSite: 'lax' }),
}
