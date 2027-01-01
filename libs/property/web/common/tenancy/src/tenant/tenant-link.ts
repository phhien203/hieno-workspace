import { Directive, inject } from '@angular/core'
import { RouterLink } from '@angular/router'

/**
 * The `info` of a navigation by somebody who chose a company. Without it, such as from a link in a
 * mail, people have to choose first: it changes what all their tabs show.
 */
export const TENANT_CHOSEN = 'tenant-chosen'

/** A `routerLink` to a company that people choose with it. */
@Directive({
  selector: 'a[propertyTenantLink]',
  hostDirectives: [
    {
      directive: RouterLink,
      inputs: ['routerLink: propertyTenantLink', 'replaceUrl'],
    },
  ],
})
export class TenantLink {
  constructor() {
    inject(RouterLink).info = TENANT_CHOSEN
  }
}
