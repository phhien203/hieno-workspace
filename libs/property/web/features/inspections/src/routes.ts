import type { Routes } from '@angular/router'
import { leaveGuard } from '@property/tenancy'

/** The pages about inspections, for a child route of a company. */
export const INSPECTION_ROUTES: Routes = [
  {
    path: '',
    title: 'Inspections',
    loadComponent: () =>
      import('./list/inspection-list').then((m) => m.InspectionList),
  },
  {
    path: ':inspectionId',
    title: 'Inspection',
    canDeactivate: [leaveGuard],
    loadComponent: () =>
      import('./editor/inspection-page').then((m) => m.InspectionPage),
  },
  {
    path: ':inspectionId/report',
    title: 'Inspection report',
    loadComponent: () =>
      import('./report/inspection-report').then((m) => m.InspectionReport),
  },
]
