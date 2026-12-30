import type { BuildingKind } from '@property/api-contract'

export const KIND_NAMES: Readonly<Record<BuildingKind, string>> = {
  residential: 'Residential',
  office: 'Office',
  retail: 'Retail',
  public: 'Public',
}
