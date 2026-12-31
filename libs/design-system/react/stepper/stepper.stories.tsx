import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { type HnStep, HnStepper } from '@hieno/react/stepper'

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

const meta: Meta<typeof HnStepper> = {
  title: 'Components/Stepper',
  component: HnStepper,
  // stepper.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { exclude: ['onSelectedChange', 'selected', 'texts'] },
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
}

export default meta

type Story = StoryObj<typeof HnStepper>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: {
    size: 'medium',
    heading: true,
    headingLevel: 2,
    defaultSelected: 1,
    steps: STEPS,
  },
  render: (args) => <HnStepper {...args} key={args.defaultSelected} />,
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
  render: () => <HnStepper steps={STEPS} />,
}

/** Without labels, the heading says which step it is. */
export const Small: Story = {
  render: () => (
    <HnStepper size="small" heading steps={STEPS} defaultSelected={1} />
  ),
}

/** Steps that do not fit scroll. The open one is always visible. */
export const Many: Story = {
  render: () => (
    <div style={{ inlineSize: '30rem' }}>
      <HnStepper steps={MANY} defaultSelected={6} />
    </div>
  ),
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
  globals: { pseudo: { hover: true } },
  render: () => <HnStepper steps={STEPS} defaultSelected={1} />,
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => <HnStepper steps={STEPS} defaultSelected={1} />,
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '24rem' }}>
      <HnStepper
        heading
        steps={[
          { label: 'Donaudampfschifffahrtsgesellschaftskapitän' },
          { label: 'What else to know about old words' },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-stepper-heading')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnStepper
        heading
        steps={[
          { label: 'الطفل', state: 'completed' },
          { label: 'الروضة' },
          { label: 'ملخص' },
        ]}
        defaultSelected={1}
        texts={{
          name: 'الخطوات',
          position: (step, count) => `الخطوة ${step} من ${count}`,
          completed: 'مكتملة',
        }}
      />
    </div>
  ),
}
