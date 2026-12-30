import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { type HnStep, HnStepper } from './stepper'

const STEPS: HnStep[] = [
  { label: 'Child', state: 'completed' },
  { label: 'Daycare' },
  { label: 'Contact', state: 'attention' },
  { label: 'Appendices', state: 'paused' },
  { label: 'Summary', state: 'disabled' },
]
const MANY: HnStep[] = Array.from({ length: 12 }, (_, index) => ({
  label: 'Part ' + (index + 1),
  state: index < 6 ? 'completed' : 'available',
}))

const meta: Meta<HnStepper> = {
  title: 'Components/Stepper',
  component: HnStepper,
  // stepper.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnStepper] })],
  parameters: { controls: { exclude: ['selectedChange', 'texts'] } },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
}

export default meta

type Story = StoryObj<HnStepper>

/** Use the controls to try each input. */
export const Default: Story = {
  args: {
    size: 'medium',
    heading: true,
    headingLevel: 2,
    selected: 1,
    steps: STEPS,
  },
  render: (args) => ({
    props: args,
    template: `<hn-stepper [steps]="steps" [size]="size" [heading]="heading" [headingLevel]="headingLevel" [(selected)]="selected" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const child = canvas.getByRole('button', {
      name: 'Child. Step 1 of 5. Completed',
    })
    await userEvent.tab()
    await expect(child).toHaveFocus()
    await expect(child).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(child).toHaveAttribute('aria-current', 'step')
    const heading = canvas.getByRole('heading', { name: 'Step 1 of 5: Child' })
    await waitFor(() => expect(heading).toHaveFocus())

    // The heading is after the steps.
    await userEvent.tab({ shift: true })
    await userEvent.tab({ shift: true })
    const step = canvasElement.ownerDocument.activeElement
    await expect(step).toHaveAccessibleName(/^Contact/)
    await userEvent.keyboard(' ')
    await waitFor(() => expect(step).toHaveAttribute('aria-current', 'step'))
  },
}

export const States: Story = {
  render: () => ({
    props: { steps: STEPS },
    template: `<hn-stepper [steps]="steps" />`,
  }),
}

/** Without labels, the heading says which step it is. */
export const Small: Story = {
  render: () => ({
    props: { steps: STEPS },
    template: `<hn-stepper size="small" heading [steps]="steps" [selected]="1" />`,
  }),
}

/** Steps that do not fit scroll. The open one is always visible. */
export const Many: Story = {
  render: () => ({
    props: { steps: MANY },
    template: `<div style="inline-size: 30rem"><hn-stepper [steps]="steps" [selected]="6" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const area = canvasElement.querySelector('.hn-stepper-scroll')
    const current = canvas.getByRole('button', { name: 'Part 7. Step 7 of 12' })
    await waitFor(() => {
      const outer = area?.getBoundingClientRect()
      const inner = current.getBoundingClientRect()
      return expect(
        inner.left >= (outer?.left ?? 0) && inner.right <= (outer?.right ?? 0),
      ).toBe(true)
    })
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    props: { steps: STEPS },
    template: `<hn-stepper [steps]="steps" [selected]="1" />`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    props: { steps: STEPS },
    template: `<hn-stepper [steps]="steps" [selected]="1" />`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    props: {
      steps: [
        { label: 'Donaudampfschifffahrtsgesellschaftskapitän' },
        { label: 'What else to know about old words' },
      ],
    },
    template: `<div style="inline-size: 24rem"><hn-stepper heading [steps]="steps" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-stepper-heading')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: {
      steps: [
        { label: 'الطفل', state: 'completed' },
        { label: 'الروضة' },
        { label: 'ملخص' },
      ],
      texts: {
        name: 'الخطوات',
        position: (step: number, count: number) =>
          'الخطوة ' + step + ' من ' + count,
        completed: 'مكتملة',
      },
    },
    template: `<div dir="rtl" lang="ar"><hn-stepper heading [steps]="steps" [selected]="1" [texts]="texts" /></div>`,
  }),
}
