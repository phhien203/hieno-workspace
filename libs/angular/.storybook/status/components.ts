type Origin = 'HDS-based' | 'Hieno Original'
export type Progress = 'Planned' | 'In progress' | 'In review' | 'Done'

// Components are listed as in docs/design-system-plan.md.
const GROUPS = [
  {
    name: 'Forms',
    origin: 'HDS-based',
    components: [
      'Button',
      'Checkbox',
      'Date Input',
      'Fieldset',
      'File Input',
      'Number Input',
      'Password Input',
      'Phone Input',
      'Radio Button',
      'Select and Search',
      'Selection Group',
      'Switch',
      'Text Input',
      'Textarea',
      'Time Input',
    ],
  },
  {
    name: 'Feedback',
    origin: 'HDS-based',
    components: [
      'Dialog',
      'Loading Spinner',
      'Notification',
      'Status Label',
      'Tooltip',
    ],
  },
  {
    name: 'Navigation',
    origin: 'HDS-based',
    components: [
      'Breadcrumb',
      'Footer',
      'Header',
      'Link',
      'Linkbox',
      'Pagination',
      'Side Navigation',
      'Step by Step',
      'Stepper',
      'Tabs',
    ],
  },
  {
    name: 'Content and layout',
    origin: 'HDS-based',
    components: [
      'Accordion',
      'Card',
      'Columns',
      'Container',
      'Hero',
      'Highlight',
      'Image with Card',
      'Section',
      'Table',
      'Tag',
    ],
  },
  { name: 'Consent', origin: 'HDS-based', components: ['Cookie Consent'] },
  {
    name: 'Display',
    origin: 'Hieno Original',
    components: [
      'Avatar',
      'Progress',
      'Skeleton',
      'Separator',
      'Typography',
      'Kbd',
      'Empty',
      'Item',
      'Code Block',
      'Button Group',
      'Aspect Ratio',
      'Native Select',
    ],
  },
  {
    name: 'Interactive',
    origin: 'Hieno Original',
    components: [
      'Popover',
      'Dropdown Menu',
      'Context Menu',
      'Menubar',
      'Navigation Menu',
      'Command',
      'Hover Card',
      'Drawer',
      'Sheet',
      'Slider',
      'Toggle',
      'Toggle Group',
      'Input OTP',
      'Collapsible',
      'Resizable',
      'Scroll Area',
    ],
  },
  {
    name: 'Conversation',
    origin: 'Hieno Original',
    components: [
      'Message',
      'Bubble',
      'Message Scroller',
      'Attachment',
      'Marker',
      'Questionnaire',
      'Trace',
    ],
  },
  {
    name: 'Separate design work',
    origin: 'Hieno Original',
    components: ['Chart', 'Carousel'],
  },
] as const satisfies {
  name: string
  origin: Origin
  components: string[]
}[]

type ComponentName = (typeof GROUPS)[number]['components'][number]

// Update this when work on a component starts or ends. The others are planned.
// Only the owner moves a component from review to done.
const PROGRESS: Partial<Record<ComponentName, Progress>> = {
  Accordion: 'In review',
  Button: 'Done',
  Card: 'In review',
  Checkbox: 'Done',
  Columns: 'In review',
  Container: 'In review',
  'Date Input': 'In review',
  Dialog: 'In review',
  Fieldset: 'Done',
  'File Input': 'In review',
  Hero: 'In review',
  Highlight: 'In review',
  'Image with Card': 'In review',
  'Loading Spinner': 'In review',
  Notification: 'In review',
  'Number Input': 'Done',
  'Password Input': 'Done',
  'Phone Input': 'In review',
  'Radio Button': 'Done',
  Section: 'In review',
  'Select and Search': 'In review',
  'Selection Group': 'Done',
  'Status Label': 'In review',
  Switch: 'Done',
  Table: 'In review',
  Tag: 'In review',
  'Text Input': 'Done',
  Textarea: 'Done',
  'Time Input': 'In review',
  Tooltip: 'In review',
}

export const COMPONENTS = GROUPS.flatMap((group) =>
  group.components.map((name) => ({
    name,
    group: group.name,
    origin: group.origin,
    progress: PROGRESS[name] ?? 'Planned',
  })),
)
