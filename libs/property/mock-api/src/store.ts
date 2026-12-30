import type { Building } from '@property/api-contract'
import { seedBuildings } from './seed-buildings'
import { seedInspections } from './seed-inspections'
import type { StoredInspection } from './stored-inspection'

interface State {
  userId: string | null
  /** By the slug of the company, like the inspections. */
  buildings: Record<string, Building[]>
  inspections: Record<string, StoredInspection[]>
}

// Change the number when the shape of the state changes.
const KEY = 'property-mock-state-2'

function seed(): State {
  const buildings = seedBuildings()
  return { userId: null, buildings, inspections: seedInspections(buildings) }
}

/**
 * What the mock backend remembers. It is in the session storage, so a reload keeps the changes
 * and a new tab starts again.
 */
export class MockStore {
  private readonly state: State

  constructor(private readonly storage: Storage) {
    const text = storage.getItem(KEY)
    this.state = text ? (JSON.parse(text) as State) : seed()
  }

  get userId(): string | null {
    return this.state.userId
  }

  set userId(userId: string | null) {
    this.state.userId = userId
    this.save()
  }

  buildingsOf(tenant: string): readonly Building[] {
    return this.state.buildings[tenant] ?? []
  }

  saveBuilding(tenant: string, building: Building) {
    this.state.buildings[tenant] = replace(this.buildingsOf(tenant), building)
    this.save()
  }

  inspectionsOf(tenant: string): readonly StoredInspection[] {
    return this.state.inspections[tenant] ?? []
  }

  saveInspection(tenant: string, inspection: StoredInspection) {
    this.state.inspections[tenant] = replace(
      this.inspectionsOf(tenant),
      inspection,
    )
    this.save()
  }

  /** Gives the photo as base64. */
  photo(tenant: string, id: string): string | null {
    return this.storage.getItem(photoKey(tenant, id))
  }

  /** Throws when the storage is full. */
  addPhoto(tenant: string, id: string, base64: string) {
    this.storage.setItem(photoKey(tenant, id), base64)
  }

  removePhoto(tenant: string, id: string) {
    this.storage.removeItem(photoKey(tenant, id))
  }

  private save() {
    this.storage.setItem(KEY, JSON.stringify(this.state))
  }
}

const photoKey = (tenant: string, id: string) =>
  `property-mock-photo/${tenant}/${id}`

function replace<T extends { readonly id: string }>(
  all: readonly T[],
  changed: T,
): T[] {
  return [...all.filter(({ id }) => id !== changed.id), changed]
}
