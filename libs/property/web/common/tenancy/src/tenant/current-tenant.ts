import { Service, inject } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import type { Permission } from '@property/api-contract'
import { SessionStore } from '../session/session-store'
import { TENANT_PARAM } from './tenant-param'

/**
 * The company in the URL. The component of the `:tenant` route provides it, and `TenantRouteReuse`
 * makes that component again for another company. So one instance is always about one company, and
 * what depends on it cannot live longer than that.
 */
@Service({ autoProvided: false })
export class CurrentTenant {
  private readonly membership = findMembership()

  readonly tenant = this.membership.tenant
  readonly role = this.membership.role

  /** Whether to offer something. The backend decides whether it is allowed. */
  can(permission: Permission): boolean {
    return this.membership.permissions.includes(permission)
  }

  /** The address of something in the API of this company. */
  apiUrl(path: string): string {
    return `/api/tenants/${encodeURIComponent(this.tenant.slug)}/${path}`
  }

  /** The router commands of a page of this company. */
  link(...path: string[]): string[] {
    return ['/t', this.tenant.slug, ...path]
  }
}

function findMembership() {
  const slug = inject(ActivatedRoute).snapshot.paramMap.get(TENANT_PARAM)
  const membership = inject(SessionStore).membershipOf(slug)
  if (!membership) throw new Error('Protect this route with memberGuard')
  return membership
}
