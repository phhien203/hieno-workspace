import type { Routes } from '@angular/router'
import type { InspectionPage } from './inspection-page'

/** The pages about inspections, for a child route of a company. */
export const INSPECTION_ROUTES: Routes = [
  {
    path: '',
    title: 'Inspections',
    loadComponent: () =>
      import('./inspection-list').then((m) => m.InspectionList),
  },
  {
    path: ':inspectionId',
    title: 'Inspection',
    canDeactivate: [(page: InspectionPage) => page.canLeave()],
    loadComponent: () =>
      import('./inspection-page').then((m) => m.InspectionPage),
  },
  {
    path: ':inspectionId/report',
    title: 'Inspection report',
    loadComponent: () =>
      import('./inspection-report').then((m) => m.InspectionReport),
  },
]
