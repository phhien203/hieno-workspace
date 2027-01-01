import type { HttpInterceptorFn } from '@angular/common/http'
import { inject } from '@angular/core'
import { tap } from 'rxjs'
import { isOtherTenant } from './conflicts'
import { TenantSwitch } from './tenant-switch'

/** Follows a switch in another tab that this tab did not hear about. */
export const otherTenantInterceptor: HttpInterceptorFn = (request, next) => {
  const tenants = inject(TenantSwitch)
  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        if (isOtherTenant(error)) void tenants.follow()
      },
    }),
  )
}
