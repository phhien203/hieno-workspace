import { z } from 'zod'

export const BuildingInput = z.object({
  name: z.string().trim().min(1).max(80),
  kind: z.enum(['residential', 'office', 'retail', 'public']),
  street: z.string().trim().min(1).max(120),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/),
  city: z.string().trim().min(1).max(80),
})
export type BuildingInput = z.output<typeof BuildingInput>

export const BuildingUpdate = BuildingInput.extend({ version: z.int() })

// As in the mock backend: what makes no sense gets the default.
export const BuildingQuery = z.object({
  search: z.string().trim().max(200).catch(''),
  sort: z.enum(['name', 'city', 'lastInspectedOn']).catch('name'),
  order: z.enum(['ascending', 'descending']).catch('ascending'),
  page: z.coerce.number().int().min(1).max(1_000_000).catch(1),
})
export type BuildingQuery = z.output<typeof BuildingQuery>
