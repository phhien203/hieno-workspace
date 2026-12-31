import type { BuildingKind } from '@property/api-contract'

export const KIND_NAMES: Readonly<Record<BuildingKind, string>> = {
  residential: 'Residential',
  office: 'Office',
  retail: 'Retail',
  public: 'Public',
}

export const BUILDING_KINDS = Object.keys(KIND_NAMES) as readonly BuildingKind[]
