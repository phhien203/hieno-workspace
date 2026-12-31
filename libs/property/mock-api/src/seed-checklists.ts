import type {
  ChecklistItem,
  ChecklistOption,
  ChecklistSection,
} from '@property/api-contract'
import type { StoredChecklist } from './stored-checklist'

function ask(
  id: string,
  question: string,
  change: Partial<ChecklistItem> = {},
): ChecklistItem {
  return {
    id,
    question,
    help: '',
    type: 'check',
    isRequired: true,
    severity: 'serious',
    options: [],
    unit: '',
    min: null,
    max: null,
    askWhen: null,
    ...change,
  }
}

/** The options of a question. An exclamation mark at the end makes one a fault. */
const options = (texts: Record<string, string>): ChecklistOption[] =>
  Object.entries(texts).map(([id, text]) => ({
    id,
    label: text.replace(/!$/, ''),
    isFault: text.endsWith('!'),
  }))

const when = (itemId: string, ...values: string[]) => ({
  askWhen: { itemId, values },
})

const section = (
  id: string,
  title: string,
  items: ChecklistItem[],
  buildingKinds: ChecklistSection['buildingKinds'] = [],
): ChecklistSection => ({ id, title, buildingKinds, items })

/** Uses everything that a checklist can do. */
const YEARLY = [
  section('outside', 'Outside', [
    ask('roof', 'The roof and gutters are clean and whole'),
    ask('walls', 'What condition are the outer walls in?', {
      type: 'choice',
      severity: 'urgent',
      options: options({
        good: 'Good',
        cracks: 'Small cracks',
        loose: 'Loose parts!',
      }),
    }),
    ask('walls-where', 'Where are the loose parts?', {
      type: 'text',
      help: 'Close the area under them before you go on.',
      ...when('walls', 'loose'),
    }),
    ask('yard', 'The yard and paths are safe to walk on', {
      severity: 'minor',
    }),
  ]),
  section('shared', 'Shared areas', [
    ask('stairs', 'The stairs and their lights are in order'),
    ask('doors', 'The outer doors close and lock'),
    ask('has-lift', 'Does the building have a lift?', {
      type: 'choice',
      options: options({ yes: 'Yes', no: 'No' }),
    }),
    ask('lift-valid', 'The official inspection of the lift is valid', {
      severity: 'urgent',
      help: 'The date is on a sign inside the lift.',
      ...when('has-lift', 'yes'),
    }),
    ask('lift-ride', 'What did you notice during a ride?', {
      type: 'several',
      options: options({
        nothing: 'Nothing unusual',
        noise: 'Noise!',
        jerks: 'Sudden stops!',
        gap: 'It stops too high or too low!',
      }),
      ...when('has-lift', 'yes'),
    }),
  ]),
  section('heating', 'Heating and water', [
    ask('heat-source', 'What heats the building?', {
      type: 'choice',
      options: options({
        district: 'District heating',
        boiler: 'Boiler',
        pump: 'Heat pump',
      }),
    }),
    ask('boiler-pressure', 'Pressure of the boiler', {
      type: 'number',
      unit: 'bar',
      min: 1,
      max: 2.5,
      severity: 'urgent',
      ...when('heat-source', 'boiler'),
    }),
    ask('hot-water', 'Temperature of the hot water', {
      type: 'number',
      unit: '°C',
      min: 55,
      max: 65,
      help: 'Let the tap farthest from the heating run for a minute.',
    }),
    ask('water', 'The water pipes show no leaks or damp'),
    ask('damp', 'Highest moisture reading near the pipes', {
      type: 'number',
      unit: '%',
      max: 20,
      isRequired: false,
      ...when('water', 'fail'),
    }),
  ]),
  section('fire', 'Fire safety', [
    ask('exits', 'The escape routes are free and marked', {
      severity: 'urgent',
    }),
    ask('extinguishers', 'The fire extinguishers are valid'),
    ask('alarms', 'The smoke alarms work', { severity: 'urgent' }),
  ]),
  section(
    'residents',
    'Residents',
    [
      ask('complaints', 'Did residents tell you about problems?', {
        type: 'choice',
        severity: 'minor',
        options: options({ no: 'No', yes: 'Yes!' }),
      }),
    ],
    ['residential'],
  ),
  section(
    'visitors',
    'Visitors',
    [
      ask('ramps', 'People can get in with a wheelchair'),
      ask('signs', 'The signs are clean and easy to read', {
        severity: 'minor',
      }),
    ],
    ['retail', 'public'],
  ),
  section('other', 'Anything else', [
    ask('other', 'What should the next inspector know?', {
      type: 'text',
      isRequired: false,
    }),
  ]),
]

const QUICK = [
  section('outside', 'Outside', [
    ask('roof', 'The roof and gutters are clean and whole'),
    ask('facade', 'The walls and windows have no damage'),
    ask('yard', 'The yard and paths are safe to walk on', {
      severity: 'minor',
    }),
  ]),
  section('shared', 'Shared areas', [
    ask('stairs', 'The stairs and their lights are in order'),
    ask('lift', 'The lift works and its inspection is valid'),
    ask('doors', 'The outer doors close and lock'),
  ]),
  section('technical', 'Technical rooms', [
    ask('heating', 'The heating works without leaks'),
    ask('ventilation', 'The ventilation works and is clean'),
    ask('water', 'The water pipes show no leaks or damp'),
  ]),
  section('fire', 'Fire safety', [
    ask('exits', 'The escape routes are free and marked', {
      severity: 'urgent',
    }),
    ask('extinguishers', 'The fire extinguishers are valid'),
    ask('alarms', 'The smoke alarms work', { severity: 'urgent' }),
  ]),
]

function published(
  id: string,
  name: string,
  sections: ChecklistSection[],
  publisherName: string,
): StoredChecklist {
  const publishedAt = '2026-05-04T07:00:00.000Z'
  return {
    id,
    name,
    sections,
    version: 1,
    updatedAt: publishedAt,
    published: { number: 1, publishedAt, publisherName, name, sections },
  }
}

export function seedChecklists(): Record<string, StoredChecklist[]> {
  return {
    northside: [
      published('yearly', 'Yearly inspection', YEARLY, 'Aino Virtanen'),
      published('quick', 'Quick round', QUICK, 'Aino Virtanen'),
    ],
    harbour: [published('round', 'Basic round', QUICK, 'Sofia Lindberg')],
  }
}
