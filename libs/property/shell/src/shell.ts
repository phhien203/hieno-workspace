import { Component, inject } from '@angular/core'
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router'
import { HnAvatar } from '@hieno/angular/avatar'
import { HnSkipLink } from '@hieno/angular/header'
import {
  HnSideNavigation,
  HnSideNavigationLink,
} from '@hieno/angular/side-navigation'
import { NgIcon, provideIcons } from '@ng-icons/core'
import {
  lucideBuilding2,
  lucideChevronsLeft,
  lucideChevronsRight,
  lucideClipboardCheck,
  lucideLogOut,
} from '@ng-icons/lucide'
import { CurrentTenant, SessionStore, TenantBrand } from '@property/tenancy'
import { SidebarState } from './sidebar-state'
import { TenantSwitcher } from './tenant-switcher'

const ROLE_NAMES = { admin: 'Admin', inspector: 'Inspector' }
const PAGES = [
  { path: 'buildings', name: 'Buildings', icon: 'lucideBuilding2' },
  { path: 'inspections', name: 'Inspections', icon: 'lucideClipboardCheck' },
]

/**
 * The layout around the pages of one company: a sidebar with the company, the pages and the person,
 * next to the page. On a small screen, the sidebar is above the page.
 */
@Component({
  selector: 'property-shell',
  imports: [
    HnAvatar,
    HnSideNavigation,
    HnSideNavigationLink,
    HnSkipLink,
    NgIcon,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    TenantSwitcher,
  ],
  providers: [CurrentTenant, TenantBrand],
  viewProviders: [
    provideIcons({
      lucideBuilding2,
      lucideChevronsLeft,
      lucideChevronsRight,
      lucideClipboardCheck,
      lucideLogOut,
    }),
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  host: { '[class.collapsed]': 'sidebar.isCollapsed()' },
})
export class Shell {
  private readonly session = inject(SessionStore)
  protected readonly current = inject(CurrentTenant)
  protected readonly sidebar = inject(SidebarState)

  // Signing out empties the session a moment before this page goes away.
  protected readonly userName = this.session.user()?.name ?? ''
  protected readonly roleName = ROLE_NAMES[this.current.role]
  protected readonly pages = PAGES

  constructor() {
    // It has no methods. It only has to exist.
    inject(TenantBrand)
  }
}
