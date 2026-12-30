import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnTrace, HnTraceStep } from './trace'

const meta: Meta<HnTrace> = {
  title: 'Components/Trace',
  component: HnTrace,
  subcomponents: { HnTraceStep },
  // trace.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnTrace, HnTraceStep] })],
  parameters: { controls: { exclude: ['allTexts', 'openChange', 'texts'] } },
}

export default meta

type Story = StoryObj<HnTrace>

/** People press the button when they want to check the steps. */
export const Default: Story = {
  args: { label: 'Looked in 2 places', open: false },
  render: (args) => ({
    props: args,
    template: `<hn-trace [label]="label" [(open)]="open">
  <hn-trace-step label="Read the opening hours" detail="2 s">
    <p>Found 3 libraries that are open today.</p>
  </hn-trace-step>
  <hn-trace-step label="Look for the book" detail="5 s" state="error">
    <p>The catalogue did not answer.</p>
  </hn-trace-step>
  <hn-trace-step label="Look for the book again" state="running" />
  <hn-trace-step label="Write the answer" state="pending" />
</hn-trace>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Looked in 2 places' })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    const list = canvas.getByRole('list')
    await expect(list.checkVisibility()).toBe(false)

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(button).toHaveAttribute('aria-expanded', 'true'))
    await expect(list.checkVisibility()).toBe(true)
    await expect(within(list).getAllByRole('listitem')).toHaveLength(4)
    await userEvent.keyboard(' ')
    await waitFor(() => expect(list.checkVisibility()).toBe(false))
    button.blur()
  },
}

/** Each state has its own icon, and screen readers say it. An error has a visible text. */
export const Open: Story = {
  render: () => ({
    template: `<hn-trace label="Looked in 2 places" [open]="true">
  <hn-trace-step label="Read the opening hours" detail="2 s">
    <p>Found 3 libraries that are open today.</p>
  </hn-trace-step>
  <hn-trace-step label="Look for the book" detail="5 s" state="error">
    <p>The catalogue did not answer.</p>
  </hn-trace-step>
  <hn-trace-step label="Look for the book again" state="running" />
  <hn-trace-step label="Write the answer" state="pending" />
</hn-trace>`,
  }),
}

export const Hover: Story = {
  ...Default,
  globals: { pseudo: { hover: true } },
  play: undefined,
}

export const Focus: Story = {
  ...Default,
  globals: { pseudo: { focusVisible: true } },
  play: undefined,
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 14rem">
  <hn-trace label="Compared the services of Lebensmittelversicherungsgesellschaft" [open]="true">
    <hn-trace-step label="Read https://example.com/a-very-long-address-without-any-space" detail="2 s" />
    <hn-trace-step label="Write the answer" />
  </hn-trace>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const trace = canvasElement.querySelector('.hn-trace')
    await expect(trace?.scrollWidth).toBe(trace?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: { texts: { done: 'تم', running: 'جار' } },
    template: `<div dir="rtl" lang="ar">
  <hn-trace label="بحثت في مكانين" [open]="true" [texts]="texts">
    <hn-trace-step label="قراءة ساعات العمل" />
    <hn-trace-step label="كتابة الجواب" state="running" />
  </hn-trace>
</div>`,
  }),
}
