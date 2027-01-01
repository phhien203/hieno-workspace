import type { Routes } from '@angular/router'
import { leaveGuard } from '@property/tenancy'

/** The pages about checklists, for a child route of a company. */
export const CHECKLIST_ROUTES: Routes = [
  {
    path: '',
    title: 'Checklists',
    loadComponent: () =>
      import('./list/checklist-list').then((m) => m.ChecklistList),
  },
  {
    path: ':checklistId',
    title: 'Checklist',
    canDeactivate: [leaveGuard],
    loadComponent: () =>
      import('./builder/checklist-page').then((m) => m.ChecklistPage),
  },
]
