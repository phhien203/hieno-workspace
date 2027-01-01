import { HttpProblem } from '@property/http-server'
import type { Request } from 'express'
import type { Access } from './access.ts'
import { sessionCookie } from './cookies.ts'

export interface SignedIn {
  /** The id of the session. */
  readonly id: string
  /** The access token for the API. */
  readonly token: string
}

export const signedOut = () =>
  new HttpProblem(401, 'signed-out', 'Sign in first')

/** Gives the session of a request, or refuses the request when there is none. */
export async function signedIn(
  request: Request,
  access: Access,
): Promise<SignedIn> {
  const id = sessionCookie.read(request)
  const token = id && (await access.tokenOf(id))
  if (!token) throw signedOut()
  return { id, token }
}
