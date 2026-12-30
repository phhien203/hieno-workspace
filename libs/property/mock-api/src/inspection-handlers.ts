import type { Answer, AnswerUpdate } from '@property/api-contract'
import { http, HttpResponse } from 'msw/http'
import { conflict, invalid, notFound, problem, refuse } from './backend'
import { CHECKLIST } from './checklist'
import { pageOf } from './page-of'
import type { MockStore } from './store'
import {
  type StoredInspection,
  canEdit,
  isComplete,
  newInspection,
  toInspection,
  toSummary,
} from './stored-inspection'

const RESULTS: readonly unknown[] = ['pass', 'fail', 'not-applicable', null]
const MAX_NOTE = 1000
const MAX_PHOTOS = 3

function toBase64(bytes: Uint8Array): string {
  let text = ''
  for (const byte of bytes) text += String.fromCharCode(byte)
  return btoa(text)
}

export function inspectionHandlers(store: MockStore) {
  const show = (tenant: string, inspection: StoredInspection) =>
    toInspection(inspection, store.buildingsOf(tenant), store.userId)

  const find = (tenant: string, id: unknown) =>
    store.inspectionsOf(tenant).find((each) => each.id === id)

  /** Gives the draft that this person can change, or the reason to refuse. */
  function draftFor(tenant: string, id: unknown) {
    const refusal = refuse(store, tenant, 'inspection.perform')
    if (refusal) return { refusal }

    const inspection = find(tenant, id)
    if (!inspection) return { refusal: notFound() }
    if (!canEdit(inspection, store.userId)) {
      return {
        refusal: problem(403, 'forbidden', 'You cannot change this inspection'),
      }
    }
    return { inspection }
  }

  return [
    http.get('*/api/tenants/:tenant/inspections', ({ params, request }) => {
      const tenant = String(params['tenant'])
      const refusal = refuse(store, tenant, 'inspection.read')
      if (refusal) return refusal

      const query = new URL(request.url).searchParams
      const status = query.get('status')
      const buildingId = query.get('buildingId')
      const found = store
        .inspectionsOf(tenant)
        .filter((each) => !buildingId || each.buildingId === buildingId)
        .map((each) => toSummary(each, store.buildingsOf(tenant), store.userId))
        .filter((each) => !status || each.status === status)
        .sort((a, b) =>
          (b.submittedAt ?? b.startedAt).localeCompare(
            a.submittedAt ?? a.startedAt,
          ),
        )
      return HttpResponse.json(pageOf(found, query))
    }),

    http.post(
      '*/api/tenants/:tenant/inspections',
      async ({ params, request }) => {
        const tenant = String(params['tenant'])
        const refusal = refuse(store, tenant, 'inspection.perform')
        if (refusal) return refusal

        const { buildingId } = (await request.json()) as { buildingId: string }
        if (!store.buildingsOf(tenant).some(({ id }) => id === buildingId)) {
          return notFound()
        }
        const draft = store
          .inspectionsOf(tenant)
          .find(
            (each) =>
              each.buildingId === buildingId && canEdit(each, store.userId),
          )
        if (draft) return HttpResponse.json(show(tenant, draft))

        const inspection = newInspection(
          buildingId,
          store.userId ?? '',
          CHECKLIST,
        )
        store.saveInspection(tenant, inspection)
        return HttpResponse.json(show(tenant, inspection), { status: 201 })
      },
    ),

    http.get('*/api/tenants/:tenant/inspections/:id', ({ params }) => {
      const tenant = String(params['tenant'])
      const refusal = refuse(store, tenant, 'inspection.read')
      if (refusal) return refusal

      const inspection = find(tenant, params['id'])
      return inspection
        ? HttpResponse.json(show(tenant, inspection))
        : notFound()
    }),

    http.put(
      '*/api/tenants/:tenant/inspections/:id/answers/:itemId',
      async ({ params, request }) => {
        const tenant = String(params['tenant'])
        const update = (await request.json()) as AnswerUpdate
        const { refusal, inspection } = draftFor(tenant, params['id'])
        if (refusal) return refusal

        const { version, lastSaveId, answers } = inspection
        if (update.saveId === lastSaveId) return HttpResponse.json({ version })
        if (update.version !== version) return conflict()

        const before = answers.find(({ itemId }) => itemId === params['itemId'])
        if (!before) return notFound()
        if (
          !RESULTS.includes(update.result) ||
          typeof update.note !== 'string' ||
          update.note.length > MAX_NOTE ||
          update.photoIds.length > MAX_PHOTOS ||
          !update.photoIds.every((id) => store.photo(tenant, id))
        ) {
          return invalid()
        }

        const answer: Answer = {
          itemId: before.itemId,
          result: update.result,
          note: update.note,
          photoIds: update.photoIds,
        }
        store.saveInspection(tenant, {
          ...inspection,
          version: version + 1,
          lastSaveId: update.saveId,
          answers: answers.map((each) => (each === before ? answer : each)),
        })
        for (const id of before.photoIds) {
          if (!answer.photoIds.includes(id)) store.removePhoto(tenant, id)
        }
        return HttpResponse.json({ version: version + 1 })
      },
    ),

    http.post(
      '*/api/tenants/:tenant/inspections/:id/photos',
      async ({ params, request }) => {
        const tenant = String(params['tenant'])
        const bytes = new Uint8Array(await request.arrayBuffer())
        const { refusal } = draftFor(tenant, params['id'])
        if (refusal) return refusal
        // Every JPEG starts with these bytes.
        if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return invalid()

        const id = crypto.randomUUID()
        try {
          store.addPhoto(tenant, id, toBase64(bytes))
        } catch {
          return problem(507, 'unavailable', 'There is no room for the photo')
        }
        return HttpResponse.json({ id }, { status: 201 })
      },
    ),

    http.get('*/api/tenants/:tenant/photos/:id', ({ params }) => {
      const tenant = String(params['tenant'])
      const refusal = refuse(store, tenant, 'inspection.read')
      if (refusal) return refusal

      const photo = store.photo(tenant, String(params['id']))
      return photo
        ? new HttpResponse(
            Uint8Array.from(atob(photo), (each) => each.charCodeAt(0)),
            { headers: { 'Content-Type': 'image/jpeg' } },
          )
        : notFound()
    }),

    http.post(
      '*/api/tenants/:tenant/inspections/:id/submission',
      async ({ params, request }) => {
        const tenant = String(params['tenant'])
        const { version } = (await request.json()) as { version: number }
        const { refusal, inspection } = draftFor(tenant, params['id'])
        if (refusal) return refusal
        if (version !== inspection.version) return conflict()
        if (!isComplete(inspection)) return invalid()

        const now = new Date()
        const submitted: StoredInspection = {
          ...inspection,
          submittedAt: now.toISOString(),
          version: version + 1,
        }
        store.saveInspection(tenant, submitted)

        const building = store
          .buildingsOf(tenant)
          .find(({ id }) => id === inspection.buildingId)
        if (building) {
          // People do not edit this field, so the version stays and their changes still save.
          // Swedish dates look like 2026-12-30.
          const lastInspectedOn = now.toLocaleDateString('sv-SE')
          store.saveBuilding(tenant, { ...building, lastInspectedOn })
        }
        return HttpResponse.json(show(tenant, submitted))
      },
    ),
  ]
}
