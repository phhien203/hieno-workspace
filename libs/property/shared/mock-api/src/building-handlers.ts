import type {
  Building,
  BuildingInput,
  ChecklistChoice,
  BuildingUpdate,
} from '@property/api-contract'
import { BUILDING_KINDS } from '@property/checklist-rules'
import { http, HttpResponse } from 'msw/http'
import { conflict, invalid, notFound, refuse } from './backend'
import { listBuildings } from './list-buildings'
import type { MockStore } from './store'
import { toChoice } from './stored-checklist'
import { faultsOf } from './stored-inspection'

/** The fields that people can write, or undefined when one is not valid. */
function parseBuilding(body: unknown): BuildingInput | undefined {
  const input = (body ?? {}) as Partial<Record<keyof BuildingInput, unknown>>
  const text = (value: unknown, maxLength: number) => {
    const trimmed = typeof value === 'string' ? value.trim() : ''
    return trimmed.length <= maxLength ? trimmed : ''
  }
  const name = text(input.name, 80)
  const street = text(input.street, 120)
  const city = text(input.city, 80)
  const postalCode = text(input.postalCode, 5)
  const kind = BUILDING_KINDS.find((known) => known === input.kind)
  if (!name || !street || !city || !kind || !/^\d{5}$/.test(postalCode)) {
    return undefined
  }
  return { name, kind, street, postalCode, city }
}

export function buildingHandlers(store: MockStore) {
  return [
    http.get('*/api/tenants/:tenant/buildings', ({ params, request }) => {
      const refusal = refuse(store, params['tenant'], 'building.read')
      if (refusal) return refusal

      const { searchParams } = new URL(request.url)
      return HttpResponse.json(
        listBuildings(
          store.buildingsOf(String(params['tenant'])),
          searchParams,
        ),
      )
    }),

    http.post(
      '*/api/tenants/:tenant/buildings',
      async ({ params, request }) => {
        const refusal = refuse(store, params['tenant'], 'building.create')
        if (refusal) return refusal

        const input = parseBuilding(await request.json())
        if (!input) return invalid()

        const building: Building = {
          ...input,
          id: crypto.randomUUID(),
          lastInspectedOn: null,
          version: 1,
        }
        store.saveBuilding(String(params['tenant']), building)
        return HttpResponse.json(building, { status: 201 })
      },
    ),

    http.get('*/api/tenants/:tenant/buildings/:id', ({ params }) => {
      const refusal = refuse(store, params['tenant'], 'building.read')
      if (refusal) return refusal

      const building = store
        .buildingsOf(String(params['tenant']))
        .find(({ id }) => id === params['id'])
      return building ? HttpResponse.json(building) : notFound()
    }),

    http.put(
      '*/api/tenants/:tenant/buildings/:id',
      async ({ params, request }) => {
        const refusal = refuse(store, params['tenant'], 'building.update')
        if (refusal) return refusal

        const tenant = String(params['tenant'])
        const current = store
          .buildingsOf(tenant)
          .find(({ id }) => id === params['id'])
        if (!current) return notFound()

        const body = (await request.json()) as BuildingUpdate
        const input = parseBuilding(body)
        if (!input) return invalid()
        if (body.version !== current.version) return conflict()

        const building: Building = {
          ...current,
          ...input,
          version: current.version + 1,
        }
        store.saveBuilding(tenant, building)
        return HttpResponse.json(building)
      },
    ),

    http.get('*/api/tenants/:tenant/buildings/:id/checklists', ({ params }) => {
      const refusal = refuse(store, params['tenant'], 'inspection.perform')
      if (refusal) return refusal

      const tenant = String(params['tenant'])
      const building = store
        .buildingsOf(tenant)
        .find(({ id }) => id === params['id'])
      if (!building) return notFound()

      return HttpResponse.json(
        store
          .checklistsOf(tenant)
          .map((each) => toChoice(each, building))
          .filter((each): each is ChecklistChoice => each !== undefined)
          .sort((a, b) => a.name.localeCompare(b.name)),
      )
    }),

    http.get('*/api/tenants/:tenant/buildings/:id/faults', ({ params }) => {
      const refusal = refuse(store, params['tenant'], 'inspection.read')
      if (refusal) return refusal

      const tenant = String(params['tenant'])
      if (!store.buildingsOf(tenant).some(({ id }) => id === params['id'])) {
        return notFound()
      }
      return HttpResponse.json(
        store
          .inspectionsOf(tenant)
          .filter(({ buildingId }) => buildingId === params['id'])
          .flatMap(faultsOf)
          .sort((a, b) => b.foundAt.localeCompare(a.foundAt)),
      )
    }),
  ]
}
