import type {
  Building,
  Checklist,
  ChecklistChoice,
  ChecklistCondition,
  ChecklistItem,
  ChecklistOption,
  ChecklistSection,
  ChecklistSummary,
  PublishedChecklist,
  QuestionType,
  Severity,
} from '@property/api-contract'
import {
  BUILDING_KINDS,
  LIMITS,
  hasOptions,
  isSame,
  sectionsFor,
} from '@property/checklist-rules'

const TYPES: readonly QuestionType[] = [
  'check',
  'choice',
  'several',
  'number',
  'text',
]
const SEVERITIES: readonly Severity[] = ['minor', 'serious', 'urgent']

/** A checklist as the backend keeps it. The sections are the draft. */
export interface StoredChecklist {
  readonly id: string
  readonly name: string
  readonly sections: ChecklistSection[]
  readonly version: number
  readonly updatedAt: string
  readonly published: PublishedChecklist | null
}

function hasChanges({ name, sections, published }: StoredChecklist): boolean {
  if (!published) return true

  return name !== published.name || !isSame(sections, published.sections)
}

export function toChecklistSummary(
  checklist: StoredChecklist,
): ChecklistSummary {
  const { id, name, sections, updatedAt, published } = checklist
  return {
    id,
    name,
    questionCount: sections.flatMap(({ items }) => items).length,
    updatedAt,
    publishedNumber: published?.number ?? null,
    hasChanges: hasChanges(checklist),
  }
}

export function toChecklist(checklist: StoredChecklist): Checklist {
  const { sections, version, published } = checklist
  return { ...toChecklistSummary(checklist), sections, version, published }
}

/** The checklist for people who inspect this building, or undefined when it asks nothing there. */
export function toChoice(
  { id, published }: StoredChecklist,
  { kind }: Building,
): ChecklistChoice | undefined {
  if (!published) return undefined

  const questionCount = sectionsFor(published.sections, kind).flatMap(
    ({ items }) => items,
  ).length
  return questionCount > 0
    ? { id, name: published.name, questionCount }
    : undefined
}

type Unknown<T> = { readonly [Key in keyof T]?: unknown }

const isText = (value: unknown, max: number) =>
  typeof value === 'string' && value.length <= max

const isLimit = (value: unknown) => value === null || Number.isFinite(value)

/** Whether it is a list of this length at most, and each part is good. */
const isList = <T>(
  value: unknown,
  max: number,
  isGood: (each: Unknown<T>) => boolean,
) =>
  Array.isArray(value) &&
  value.length <= max &&
  value.every((each) => !!each && typeof each === 'object' && isGood(each))

const isOption = ({ id, label, isFault }: Unknown<ChecklistOption>) =>
  isText(id, LIMITS.id) &&
  isText(label, LIMITS.option) &&
  typeof isFault === 'boolean'

function isCondition(value: unknown): boolean {
  if (value === null) return true

  const { itemId, values } = (value ?? {}) as Unknown<ChecklistCondition>
  return (
    isText(itemId, LIMITS.id) &&
    Array.isArray(values) &&
    values.length <= LIMITS.options &&
    values.every((each) => isText(each, LIMITS.id))
  )
}

const isItem = (item: Unknown<ChecklistItem>) =>
  isText(item.id, LIMITS.id) &&
  isText(item.question, LIMITS.question) &&
  isText(item.help, LIMITS.help) &&
  isText(item.unit, LIMITS.unit) &&
  TYPES.some((type) => type === item.type) &&
  SEVERITIES.some((severity) => severity === item.severity) &&
  typeof item.isRequired === 'boolean' &&
  isList<ChecklistOption>(item.options, LIMITS.options, isOption) &&
  isLimit(item.min) &&
  isLimit(item.max) &&
  isCondition(item.askWhen)

const isSection = (section: Unknown<ChecklistSection>) =>
  isText(section.id, LIMITS.id) &&
  isText(section.title, LIMITS.title) &&
  Array.isArray(section.buildingKinds) &&
  section.buildingKinds.every((kind) => BUILDING_KINDS.includes(kind)) &&
  isList<ChecklistItem>(section.items, LIMITS.questions, isItem)

/** Whether the draft can be saved. It can be unfinished, but must have the right shape. */
export function isDraft(sections: unknown): sections is ChecklistSection[] {
  if (!isList<ChecklistSection>(sections, LIMITS.sections, isSection)) {
    return false
  }
  const all = sections as ChecklistSection[]
  const items = all.flatMap((each) => each.items)
  const hasOwnIds = (parts: readonly { id: string }[]) =>
    new Set(parts.map(({ id }) => id)).size === parts.length
  return (
    items.length <= LIMITS.questions &&
    hasOwnIds(all) &&
    hasOwnIds(items) &&
    items.every(({ type, options }) => hasOptions(type) || !options.length)
  )
}
