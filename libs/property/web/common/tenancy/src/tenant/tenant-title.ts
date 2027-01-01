import { Service, inject } from '@angular/core'
import { Title } from '@angular/platform-browser'
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router'
import { SessionStore } from '../session/session-store'
import { TENANT_PARAM } from './tenant-param'

const PRODUCT = 'Property Inspections'

/** Puts the company after the title of the page. */
@Service()
export class TenantTitle extends TitleStrategy {
  private readonly title = inject(Title)
  private readonly session = inject(SessionStore)

  override updateTitle(snapshot: RouterStateSnapshot) {
    let route = snapshot.root
    while (route.firstChild) route = route.firstChild

    const membership = this.session.membershipOf(
      route.paramMap.get(TENANT_PARAM),
    )
    const page = this.buildTitle(snapshot)
    const owner = membership?.tenant.name ?? PRODUCT
    this.title.setTitle(page ? `${page} – ${owner}` : owner)
  }
}
