import { inject } from '@angular/core'
import {
  type CanActivateFn,
  RedirectCommand,
  Router,
  type RouterStateSnapshot,
} from '@angular/router'
import type { Permission } from '@property/api-contract'
import { SessionStore } from '../session/session-store'
import { TENANT_PARAM } from './tenant-param'

// The address stays, so people can see it and send it to somebody who can help.
function noAccess({ url }: RouterStateSnapshot): RedirectCommand {
  return new RedirectCommand(inject(Router).parseUrl('/no-access'), {
    browserUrl: url,
  })
}

/** Lets only signed-in members of the company in the URL pass. */
export const memberGuard: CanActivateFn = (route, state) => {
  const session = inject(SessionStore)
  if (!session.user()) {
    return inject(Router).createUrlTree(['/sign-in'], {
      queryParams: { returnTo: state.url },
    })
  }
  return session.membershipOf(route.paramMap.get(TENANT_PARAM))
    ? true
    : noAccess(state)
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
