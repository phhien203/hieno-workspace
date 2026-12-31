import { inject } from '@angular/core'
import type { Routes } from '@angular/router'
import { SessionStore, memberGuard, permissionGuard } from '@property/tenancy'
import { NoAccess } from './pages/no-access'
import { SignIn } from './pages/sign-in'

/** Opens the first company of the person. */
function home(): string {
  const session = inject(SessionStore)
  if (!session.user()) return '/sign-in'

  const [first] = session.memberships()
  return first ? `/t/${first.tenant.slug}` : '/no-access'
}

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: home },
  { path: 'sign-in', component: SignIn, title: 'Sign in' },
  {
    path: 'sign-out',
    loadComponent: () => import('./pages/sign-out').then((m) => m.SignOut),
    title: 'Sign out',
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
          import('@property/inspection-pages').then((m) => m.INSPECTION_ROUTES),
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
