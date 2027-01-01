import { inject } from '@angular/core'
import { type CanActivateFn, Router, type Routes } from '@angular/router'
import { SessionStore, memberGuard, permissionGuard } from '@property/tenancy'
import { NoAccess } from './pages/no-access'
import { SignIn } from './backend'

/** Opens the active company, or lets people choose one when they have several. */
function home(): string {
  const session = inject(SessionStore)
  if (!session.user()) return '/sign-in'

  const [first, ...others] = session.memberships()
  if (!first) return '/no-access'

  const open = session.activeMembership() ?? (others.length ? undefined : first)
  return open ? `/t/${open.tenant.slug}` : '/select-company'
}

/**
 * Only for people who have something to choose. Those with one company come here when we could not
 * open it, to try again.
 */
const choiceGuard: CanActivateFn = ({ queryParamMap }) => {
  const count = inject(SessionStore).memberships().length
  return count > 1 || (count === 1 && queryParamMap.has('failed'))
    ? true
    : inject(Router).parseUrl(home())
}

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: home },
  { path: 'sign-in', component: SignIn, title: 'Sign in' },
  {
    path: 'sign-out',
    loadComponent: () => import('./pages/sign-out').then((m) => m.SignOut),
    title: 'Sign out',
  },
  {
    path: 'select-company',
    canActivate: [choiceGuard],
    loadComponent: () =>
      import('./pages/select-tenant').then((m) => m.SelectTenant),
    title: 'Choose a company',
  },
  { path: 'no-access', component: NoAccess, title: 'No access' },
  {
    path: 't/:tenant',
    canActivate: [memberGuard],
    loadComponent: () => import('@property/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'buildings' },
      {
        path: 'buildings',
        loadChildren: () =>
          import('@property/buildings').then((m) => m.BUILDING_ROUTES),
      },
      {
        path: 'inspections',
        loadChildren: () =>
          import('@property/inspections').then((m) => m.INSPECTION_ROUTES),
      },
      {
        path: 'checklists',
        canActivate: [permissionGuard('checklist.manage')],
        loadChildren: () =>
          import('@property/checklists').then((m) => m.CHECKLIST_ROUTES),
      },
      {
        path: 'branding',
        title: 'Branding',
        canActivate: [permissionGuard('brand.update')],
        loadComponent: () =>
          import('@property/branding').then((m) => m.Branding),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found').then((m) => m.NotFound),
    title: 'Page not found',
  },
]
