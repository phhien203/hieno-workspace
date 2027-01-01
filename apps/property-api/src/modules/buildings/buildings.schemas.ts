import { BUILDING_KINDS } from '@property/checklist-rules'
import { z } from 'zod'
import { PageNumber } from '../../common/paging.ts'
import { Version } from '../../common/requests.ts'

export const BuildingInput = z.object({
  name: z.string().trim().min(1).max(80),
  kind: z.enum(BUILDING_KINDS),
  street: z.string().trim().min(1).max(120),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/),
  city: z.string().trim().min(1).max(80),
})
export type BuildingInput = z.output<typeof BuildingInput>

export const BuildingUpdate = BuildingInput.extend({ version: Version })

// As in the mock backend: what makes no sense gets the default.
export const BuildingQuery = z.object({
  search: z.string().trim().max(200).catch(''),
  sort: z.enum(['name', 'city', 'lastInspectedOn']).catch('name'),
  order: z.enum(['ascending', 'descending']).catch('ascending'),
  page: PageNumber,
})
export type BuildingQuery = z.output<typeof BuildingQuery>
