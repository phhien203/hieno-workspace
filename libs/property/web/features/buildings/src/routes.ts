import type { Routes } from '@angular/router'
import { permissionGuard } from '@property/tenancy'
import { BuildingList } from './list/building-list'

/** The pages about buildings, for a child route of a company. */
export const BUILDING_ROUTES: Routes = [
  { path: '', component: BuildingList, title: 'Buildings' },
  {
    path: 'new',
    title: 'Add building',
    canActivate: [permissionGuard('building.create')],
    loadComponent: () =>
      import('./form/new-building').then((m) => m.NewBuilding),
  },
  {
    path: ':buildingId',
    title: 'Building',
    loadComponent: () =>
      import('./detail/building-page').then((m) => m.BuildingPage),
  },
  {
    path: ':buildingId/edit',
    title: 'Edit building',
    canActivate: [permissionGuard('building.update')],
    loadComponent: () =>
      import('./form/edit-building').then((m) => m.EditBuilding),
  },
]
