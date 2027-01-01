import type { UrlTree } from '@angular/router'

/** The slug of the company that an address is about. */
export function tenantOf({ root }: UrlTree): string | undefined {
  const [area, tenant] = root.children['primary']?.segments ?? []
  return area?.path === 't' ? tenant?.path : undefined
}
