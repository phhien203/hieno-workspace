import type { Routes } from '@angular/router'
import type { InspectionPage } from './editor/inspection-page'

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
    canDeactivate: [(page: InspectionPage) => page.canLeave()],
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
