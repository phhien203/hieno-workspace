import type { Routes } from '@angular/router'
import type { ChecklistPage } from './builder/checklist-page'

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
    canDeactivate: [(page: ChecklistPage) => page.canLeave()],
    loadComponent: () =>
      import('./builder/checklist-page').then((m) => m.ChecklistPage),
  },
]
