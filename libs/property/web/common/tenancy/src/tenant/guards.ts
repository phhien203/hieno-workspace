import { inject } from '@angular/core'
import {
  type CanActivateFn,
  type CanDeactivateFn,
  RedirectCommand,
  Router,
  type RouterStateSnapshot,
} from '@angular/router'
import type { Permission } from '@property/api-contract'
import { TenantSwitch } from '../session/tenant-switch'
import { SessionStore } from '../session/session-store'
import { TENANT_CHOSEN } from './tenant-link'
import { TENANT_PARAM } from './tenant-param'

// The address stays, so people can see it and send it to somebody who can help.
function noAccess({ url }: RouterStateSnapshot): RedirectCommand {
  return new RedirectCommand(inject(Router).parseUrl('/no-access'), {
    browserUrl: url,
  })
}

/**
 * Lets only signed-in members of the company in the URL pass, and makes it the active one. That
 * happens here and not at the click, because the page before it saves while it closes, and the
 * backend accepts that only in the old company.
 */
export const memberGuard: CanActivateFn = async (route, state) => {
  const session = inject(SessionStore)
  const router = inject(Router)
  const tenants = inject(TenantSwitch)
  const page = (path: string, more = {}) =>
    router.createUrlTree([path], {
      queryParams: { returnTo: state.url, ...more },
    })
  if (!session.user()) return page('/sign-in')

  const membership = session.membershipOf(route.paramMap.get(TENANT_PARAM))
  if (!membership) return noAccess(state)

  // We always send a choice: what this tab knows about the active company can be out of date.
  const isChosen = router.currentNavigation()?.extras.info === TENANT_CHOSEN
  if (!isChosen) {
    if (membership === session.activeMembership()) return true
    if (session.memberships().length > 1) return page('/select-company')
  }
  try {
    await tenants.choose(membership.tenant.slug)
    return true
  } catch {
    return page('/select-company', { failed: true })
  }
}

/**
 * Lets a page save or ask before it closes. Not when another tab switched company: the backend
 * would refuse to save, and this tab has to follow.
 */
export const leaveGuard: CanDeactivateFn<{
  canLeave(): boolean | Promise<boolean>
}> = (page, route) => {
  const session = inject(SessionStore)
  const active = session.activeMembership()?.tenant.slug
  return session.user() && route.paramMap.get(TENANT_PARAM) !== active
    ? true
    : page.canLeave()
}

/**
 * Lets only people with this permission pass. The router has to give parameters to child routes:
 * `paramsInheritanceStrategy: 'always'`.
 */
export function permissionGuard(permission: Permission): CanActivateFn {
  return (route, state) =>
    inject(SessionStore)
      .membershipOf(route.paramMap.get(TENANT_PARAM))
      ?.permissions.includes(permission)
      ? true
      : noAccess(state)
}
