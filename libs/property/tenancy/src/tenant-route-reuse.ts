import { Service } from '@angular/core'
import {
  type ActivatedRouteSnapshot,
  BaseRouteReuseStrategy,
} from '@angular/router'
import { TENANT_PARAM } from './tenant-param'

/**
 * Makes every component again when the company changes. The router would keep them, with the data,
 * open forms and requests of the company before.
 */
@Service()
export class TenantRouteReuse extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    future: ActivatedRouteSnapshot,
    current: ActivatedRouteSnapshot,
  ): boolean {
    return (
      super.shouldReuseRoute(future, current) &&
      future.params[TENANT_PARAM] === current.params[TENANT_PARAM]
    )
  }
}
