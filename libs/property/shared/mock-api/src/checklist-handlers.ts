import type { ChecklistUpdate } from '@property/api-contract'
import { LIMITS, findProblems } from '@property/checklist-rules'
import { http, HttpResponse } from 'msw/http'
import { conflict, invalid, notFound, refuse, sessionOf } from './backend'
import type { MockStore } from './store'
import {
  type StoredChecklist,
  isDraft,
  toChecklist,
  toChecklistSummary,
} from './stored-checklist'

const isName = (name: unknown): name is string =>
  typeof name === 'string' && name.trim() !== '' && name.length <= LIMITS.name

export function checklistHandlers(store: MockStore) {
  /** Gives the checklist that this person can change, or the reason to refuse. */
  function find(tenant: string, id: unknown) {
    const refusal = refuse(store, tenant, 'checklist.manage')
    if (refusal) return { refusal }

    const checklist = store.checklistsOf(tenant).find((each) => each.id === id)
    return checklist ? { checklist } : { refusal: notFound() }
  }

  function save(tenant: string, checklist: StoredChecklist) {
    store.saveChecklist(tenant, checklist)
    return toChecklist(checklist)
  }

  return [
    http.get('*/api/tenants/:tenant/checklists', ({ params }) => {
      const tenant = String(params['tenant'])
      const refusal = refuse(store, tenant, 'checklist.manage')
      if (refusal) return refusal

      return HttpResponse.json(
        store
          .checklistsOf(tenant)
          .map(toChecklistSummary)
          .sort((a, b) => a.name.localeCompare(b.name)),
      )
    }),

    http.post(
      '*/api/tenants/:tenant/checklists',
      async ({ params, request }) => {
        const tenant = String(params['tenant'])
        const refusal = refuse(store, tenant, 'checklist.manage')
        if (refusal) return refusal

        const { name, copyOf } = (await request.json()) as {
          name: string
          copyOf: string | null
        }
        if (!isName(name)) return invalid()
        const source = store
          .checklistsOf(tenant)
          .find(({ id }) => id === copyOf)
        if (copyOf && !source) return notFound()

        const checklist = save(tenant, {
          id: crypto.randomUUID(),
          name: name.trim(),
          sections: source?.sections ?? [],
          version: 1,
          updatedAt: new Date().toISOString(),
          published: null,
        })
        return HttpResponse.json(checklist, { status: 201 })
      },
    ),

    http.get('*/api/tenants/:tenant/checklists/:id', ({ params }) => {
      const { refusal, checklist } = find(
        String(params['tenant']),
        params['id'],
      )
      return refusal ?? HttpResponse.json(toChecklist(checklist))
    }),

    http.put(
      '*/api/tenants/:tenant/checklists/:id',
      async ({ params, request }) => {
        const tenant = String(params['tenant'])
        const update = (await request.json()) as ChecklistUpdate
        const { refusal, checklist } = find(tenant, params['id'])
        if (refusal) return refusal
        if (!isName(update.name) || !isDraft(update.sections)) return invalid()
        if (update.version !== checklist.version) return conflict()

        return HttpResponse.json(
          save(tenant, {
            ...checklist,
            name: update.name.trim(),
            sections: update.sections,
            version: checklist.version + 1,
            updatedAt: new Date().toISOString(),
          }),
        )
      },
    ),

    http.post(
      '*/api/tenants/:tenant/checklists/:id/publication',
      async ({ params, request }) => {
        const tenant = String(params['tenant'])
        const { version } = (await request.json()) as { version: number }
        const { refusal, checklist } = find(tenant, params['id'])
        if (refusal) return refusal
        if (version !== checklist.version) return conflict()

        const { name, sections, published } = checklist
        if (sections.length === 0 || findProblems(sections).length > 0) {
          return invalid()
        }
        return HttpResponse.json(
          save(tenant, {
            ...checklist,
            version: version + 1,
            published: {
              number: (published?.number ?? 0) + 1,
              publishedAt: new Date().toISOString(),
              publisherName: sessionOf(store)?.user.name ?? '',
              name,
              sections,
            },
          }),
        )
      },
    ),
  ]
}
