import type { Permission, Problem, Session } from '@property/api-contract'
import { HttpResponse } from 'msw/http'
import { PERMISSIONS, TENANTS, USERS } from './companies'
import type { MockStore } from './store'

export function problem(
  status: number,
  code: Problem['code'],
  message: string,
) {
  return HttpResponse.json<Problem>({ code, message }, { status })
}

export const conflict = () =>
  problem(409, 'conflict', 'Somebody saved after you read this')
export const invalid = () =>
  problem(422, 'invalid', 'Some fields are not valid')
export const notFound = () =>
  problem(404, 'not-found', 'There is no such thing')

/** The session of the person who is signed in. */
export function sessionOf(store: MockStore): Session | undefined {
  const user = USERS.find(({ id }) => id === store.userId)
  if (!user) return undefined

  return {
    user: { id: user.id, name: user.name },
    memberships: TENANTS.flatMap((each) => {
      const tenant = { ...each, brand: store.brandOf(each) }
      const role = user.roles[tenant.slug]
      return role ? [{ tenant, role, permissions: [...PERMISSIONS[role]] }] : []
    }),
  }
}

/** Gives the reason to refuse a request about a company, or undefined. */
export function refuse(
  store: MockStore,
  tenant: unknown,
  permission: Permission,
) {
  const session = sessionOf(store)
  if (!session) return problem(401, 'signed-out', 'Sign in first')

  const membership = session.memberships.find(
    (each) => each.tenant.slug === tenant,
  )
  return membership?.permissions.includes(permission)
    ? undefined
    : problem(403, 'forbidden', 'You cannot do this in this company')
}
