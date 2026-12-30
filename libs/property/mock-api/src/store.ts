import type { Building } from '@property/api-contract'
import { seedBuildings } from './seed-buildings'

interface State {
  userId: string | null
  /** The buildings of each company, by slug. */
  buildings: Record<string, Building[]>
}

const KEY = 'property-mock-state'

/**
 * What the mock backend remembers. It is in the session storage, so a reload keeps the changes
 * and a new tab starts again.
 */
export class MockStore {
  private readonly state: State

  constructor(private readonly storage: Storage) {
    this.state = this.read() ?? { userId: null, buildings: seedBuildings() }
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
    const others = this.buildingsOf(tenant).filter(
      ({ id }) => id !== building.id,
    )
    this.state.buildings[tenant] = [...others, building]
    this.save()
  }

  private read(): State | undefined {
    const text = this.storage.getItem(KEY)
    return text ? (JSON.parse(text) as State) : undefined
  }

  private save() {
    this.storage.setItem(KEY, JSON.stringify(this.state))
  }
}
