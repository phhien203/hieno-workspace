import { BUILDING_KINDS, LIMITS, hasOptions } from '@property/checklist-rules'
import { z } from 'zod'
import { Version, text } from '../../common/requests.ts'

const Id = text(LIMITS.id)
const Name = text(LIMITS.name).trim().min(1)

const Option = z.object({
  id: Id,
  label: text(LIMITS.option),
  isFault: z.boolean(),
})

const Item = z
  .object({
    id: Id,
    question: text(LIMITS.question),
    help: text(LIMITS.help),
    type: z.enum(['check', 'choice', 'several', 'number', 'text']),
    isRequired: z.boolean(),
    severity: z.enum(['minor', 'serious', 'urgent']),
    options: z.array(Option).max(LIMITS.options),
    unit: text(LIMITS.unit),
    min: z.number().nullable(),
    max: z.number().nullable(),
    askWhen: z
      .object({ itemId: Id, values: z.array(Id).max(LIMITS.options) })
      .nullable(),
  })
  .refine(({ type, options }) => hasOptions(type) || options.length === 0)

const Section = z.object({
  id: Id,
  title: text(LIMITS.title),
  buildingKinds: z.array(z.enum(BUILDING_KINDS)),
  items: z.array(Item).max(LIMITS.questions),
})

const hasOwnIds = (parts: readonly { id: string }[]) =>
  new Set(parts.map(({ id }) => id)).size === parts.length

/** A draft can be unfinished, but must have the right shape. */
const Sections = z
  .array(Section)
  .max(LIMITS.sections)
  .refine((sections) => {
    const items = sections.flatMap((section) => section.items)
    return (
      items.length <= LIMITS.questions &&
      hasOwnIds(sections) &&
      hasOwnIds(items)
    )
  })

export const NewChecklist = z.object({
  name: Name,
  copyOf: z.string().nullable(),
})

export const ChecklistUpdate = z.object({
  name: Name,
  sections: Sections,
  version: Version,
})
export type ChecklistUpdate = z.output<typeof ChecklistUpdate>

export const Publication = z.object({ version: Version })
