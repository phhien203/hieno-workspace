import type { ChecklistSection } from '@property/api-contract'

/** The only checklist, until companies can make their own. */
export const CHECKLIST: readonly ChecklistSection[] = [
  {
    id: 'outside',
    title: 'Outside',
    items: [
      { id: 'roof', question: 'The roof and gutters are clean and whole' },
      { id: 'facade', question: 'The walls and windows have no damage' },
      { id: 'yard', question: 'The yard and paths are safe to walk on' },
    ],
  },
  {
    id: 'shared',
    title: 'Shared areas',
    items: [
      { id: 'stairs', question: 'The stairs and their lights are in order' },
      { id: 'lift', question: 'The lift works and its inspection is valid' },
      { id: 'doors', question: 'The outer doors close and lock' },
    ],
  },
  {
    id: 'technical',
    title: 'Technical rooms',
    items: [
      { id: 'heating', question: 'The heating works without leaks' },
      { id: 'ventilation', question: 'The ventilation works and is clean' },
      { id: 'water', question: 'The water pipes show no leaks or damp' },
    ],
  },
  {
    id: 'fire',
    title: 'Fire safety',
    items: [
      { id: 'exits', question: 'The escape routes are free and marked' },
      { id: 'extinguishers', question: 'The fire extinguishers are valid' },
      { id: 'alarms', question: 'The smoke alarms work' },
    ],
  },
]
