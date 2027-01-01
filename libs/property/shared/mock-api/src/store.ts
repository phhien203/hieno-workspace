import type { Brand, Building, Tenant } from '@property/api-contract'
import { seedBuildings } from './seed-buildings'
import { seedChecklists } from './seed-checklists'
import { seedInspections } from './seed-inspections'
import type { StoredChecklist } from './stored-checklist'
import type { StoredInspection } from './stored-inspection'

interface State {
  userId: string | null
  /** The slug of the company that the person works in. */
  tenant: string | null
  /** By the slug of the company, like the inspections. */
  buildings: Record<string, Building[]>
  inspections: Record<string, StoredInspection[]>
  checklists: Record<string, StoredChecklist[]>
  /** Only the brands that somebody published. */
  brands: Record<string, Brand>
}

// Change the number when the shape of the state changes.
const KEY = 'property-mock-state-5'
const PHOTO_PREFIX = 'property-mock-photo/'

function seed(): State {
  const buildings = seedBuildings()
  const checklists = seedChecklists()
  return {
    userId: null,
    tenant: null,
    buildings,
    inspections: seedInspections(buildings, checklists),
    checklists,
    brands: {},
  }
}

/**
 * What the mock backend remembers. It is in the session storage, so a reload keeps the changes
 * and a new tab starts again.
 */
export class MockStore {
  private state: State

  constructor(private readonly storage: Storage) {
    const text = storage.getItem(KEY)
    this.state = text ? (JSON.parse(text) as State) : seed()
  }

  get userId(): string | null {
    return this.state.userId
  }

  set userId(userId: string | null) {
    this.state.userId = userId
    this.state.tenant = null
    this.save()
  }

  get tenant(): string | null {
    return this.state.tenant
  }

  set tenant(slug: string | null) {
    this.state.tenant = slug
    this.save()
  }

  brandOf({ slug, brand }: Tenant): Brand {
    return this.state.brands[slug] ?? brand
  }

  saveBrand(tenant: string, brand: Brand) {
    this.state.brands[tenant] = brand
    this.save()
  }

  buildingsOf(tenant: string): readonly Building[] {
    return this.state.buildings[tenant] ?? []
  }

  saveBuilding(tenant: string, building: Building) {
    this.state.buildings[tenant] = replace(this.buildingsOf(tenant), building)
    this.save()
  }

  checklistsOf(tenant: string): readonly StoredChecklist[] {
    return this.state.checklists[tenant] ?? []
  }

  saveChecklist(tenant: string, checklist: StoredChecklist) {
    this.state.checklists[tenant] = replace(
      this.checklistsOf(tenant),
      checklist,
    )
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

  /** Puts everything back to how the demo starts. */
  reset() {
    Object.keys(this.storage)
      .filter((key) => key.startsWith(PHOTO_PREFIX))
      .forEach((key) => this.storage.removeItem(key))
    this.state = seed()
    this.save()
  }

  private save() {
    this.storage.setItem(KEY, JSON.stringify(this.state))
  }
}

const photoKey = (tenant: string, id: string) =>
  `${PHOTO_PREFIX}${tenant}/${id}`

function replace<T extends { readonly id: string }>(
  all: readonly T[],
  changed: T,
): T[] {
  return [...all.filter(({ id }) => id !== changed.id), changed]
}
