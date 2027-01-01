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
  lucideListChecks,
  lucideLogOut,
  lucidePalette,
} from '@ng-icons/lucide'
import type { Permission } from '@property/api-contract'
import {
  CurrentTenant,
  ROLE_NAMES,
  SessionStore,
  TenantBrand,
  TenantSwitch,
} from '@property/tenancy'
import { SidebarState } from './sidebar-state'
import { TenantSwitcher } from './tenant-switcher'

interface Page {
  readonly path: string
  readonly name: string
  readonly icon: string
  /** Only people with this permission see it. */
  readonly permission?: Permission
}

const PAGES: readonly Page[] = [
  { path: 'buildings', name: 'Buildings', icon: 'lucideBuilding2' },
  { path: 'inspections', name: 'Inspections', icon: 'lucideClipboardCheck' },
  {
    path: 'checklists',
    name: 'Checklists',
    icon: 'lucideListChecks',
    permission: 'checklist.manage',
  },
  {
    path: 'branding',
    name: 'Branding',
    icon: 'lucidePalette',
    permission: 'brand.update',
  },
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
      lucideListChecks,
      lucideLogOut,
      lucidePalette,
    }),
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  host: {
    '[class.collapsed]': 'sidebar.isCollapsed()',
    '[inert]': 'tenants.isChoosing()',
  },
})
export class Shell {
  private readonly session = inject(SessionStore)
  protected readonly current = inject(CurrentTenant)
  protected readonly sidebar = inject(SidebarState)
  protected readonly tenants = inject(TenantSwitch)

  // Signing out empties the session a moment before this page goes away.
  protected readonly userName = this.session.user()?.name ?? ''
  protected readonly roleName = ROLE_NAMES[this.current.role]
  protected readonly pages = PAGES.filter(
    ({ permission }) => !permission || this.current.can(permission),
  )

  constructor() {
    // It shows the brand for as long as it exists.
    inject(TenantBrand)
  }
}
