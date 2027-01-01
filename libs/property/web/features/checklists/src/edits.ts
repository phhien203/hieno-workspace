import type {
  ChecklistItem,
  ChecklistOption,
  ChecklistSection,
  QuestionType,
} from '@property/api-contract'
import { hasOptions } from '@property/checklist-rules'

type Sections = readonly ChecklistSection[]

const newId = () => crypto.randomUUID()

export const newOption = (): ChecklistOption => ({
  id: newId(),
  label: '',
  isFault: false,
})

export const newSection = (): ChecklistSection => ({
  id: newId(),
  title: '',
  buildingKinds: [],
  items: [],
})

export const newItem = (): ChecklistItem => ({
  id: newId(),
  question: '',
  help: '',
  type: 'check',
  isRequired: true,
  severity: 'serious',
  options: [],
  unit: '',
  min: null,
  max: null,
  askWhen: null,
})

export function updateSection(
  sections: Sections,
  id: string,
  change: Partial<ChecklistSection>,
): ChecklistSection[] {
  return sections.map((each) =>
    each.id === id ? { ...each, ...change } : each,
  )
}

export function updateItem(
  sections: Sections,
  id: string,
  change: Partial<ChecklistItem>,
): ChecklistSection[] {
  return sections.map((section) =>
    section.items.some((item) => item.id === id)
      ? {
          ...section,
          items: section.items.map((item) =>
            item.id === id ? { ...item, ...change } : item,
          ),
        }
      : section,
  )
}

/** What changes with the type. Parts that the new type does not have are emptied. */
export function toType(
  item: ChecklistItem,
  type: QuestionType,
): Partial<ChecklistItem> {
  const isNumber = type === 'number'
  return {
    type,
    options: !hasOptions(type)
      ? []
      : item.options.length > 0
        ? item.options
        : [newOption(), newOption()],
    unit: isNumber ? item.unit : '',
    min: isNumber ? item.min : null,
    max: isNumber ? item.max : null,
  }
}

export function removeItem(sections: Sections, id: string): ChecklistSection[] {
  return sections.map((section) => ({
    ...section,
    items: section.items.filter((item) => item.id !== id),
  }))
}

export function insertItem(
  sections: Sections,
  sectionId: string,
  item: ChecklistItem,
  index = Infinity,
): ChecklistSection[] {
  return sections.map((section) =>
    section.id === sectionId
      ? {
          ...section,
          items: [
            ...section.items.slice(0, index),
            item,
            ...section.items.slice(index),
          ],
        }
      : section,
  )
}

/** Puts a copy after the question. Its answers get their own ids. */
export function duplicateItem(
  sections: Sections,
  item: ChecklistItem,
): { sections: ChecklistSection[]; copy: ChecklistItem } {
  const copy = {
    ...item,
    id: newId(),
    options: item.options.map((option) => ({ ...option, id: newId() })),
  }
  const section = sections.find(({ items }) => items.includes(item))
  return {
    copy,
    sections: section
      ? insertItem(sections, section.id, copy, section.items.indexOf(item) + 1)
      : [...sections],
  }
}

/** The index is the place in the new section, without the question itself. */
export function moveItem(
  sections: Sections,
  id: string,
  sectionId: string,
  index: number,
): Sections {
  const from = sections.find(({ items }) =>
    items.some((each) => each.id === id),
  )
  const item = from?.items.find((each) => each.id === id)
  if (!from || !item) return sections
  if (from.id === sectionId && from.items.indexOf(item) === index) {
    return sections
  }
  return insertItem(removeItem(sections, id), sectionId, item, index)
}

/** One place up or down, also into the section before or after. */
export function moveItemBy(
  sections: Sections,
  id: string,
  step: -1 | 1,
): Sections {
  const place = sections.findIndex(({ items }) =>
    items.some((each) => each.id === id),
  )
  const section = sections[place]
  if (!section) return sections

  const index = section.items.findIndex((each) => each.id === id) + step
  if (index >= 0 && index < section.items.length) {
    return moveItem(sections, id, section.id, index)
  }
  const next = sections[place + step]
  return next
    ? moveItem(sections, id, next.id, step === 1 ? 0 : next.items.length)
    : sections
}

export function moveSectionBy(
  sections: Sections,
  id: string,
  step: -1 | 1,
): Sections {
  const index = sections.findIndex((each) => each.id === id)
  const other = sections[index + step]
  if (index < 0 || !other) return sections

  return sections.map((each, place) =>
    place === index ? other : place === index + step ? sections[index] : each,
  )
}
