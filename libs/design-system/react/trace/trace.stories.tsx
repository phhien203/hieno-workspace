import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnTrace,
  HnTraceContent,
  HnTraceStep,
  HnTraceTrigger,
} from '@hieno/react/trace'

const meta: Meta<typeof HnTrace> = {
  title: 'Components/Trace',
  component: HnTrace,
  subcomponents: { HnTraceTrigger, HnTraceContent, HnTraceStep },
  // trace.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['texts'] } },
}

export default meta

type Story = StoryObj<typeof HnTrace>

/** People press the button when they want to check the steps. */
export const Default: Story = {
  args: { defaultOpen: false },
  render: (args) => (
    <HnTrace {...args}>
      <HnTraceTrigger>Looked in 2 places</HnTraceTrigger>
      <HnTraceContent>
        <HnTraceStep label="Read the opening hours" detail="2 s">
          <p>Found 3 libraries that are open today.</p>
        </HnTraceStep>
        <HnTraceStep label="Look for the book" detail="5 s" state="error">
          <p>The catalogue did not answer.</p>
        </HnTraceStep>
        <HnTraceStep label="Look for the book again" state="running" />
        <HnTraceStep label="Write the answer" state="pending" />
      </HnTraceContent>
    </HnTrace>
  ),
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
  render: () => (
    <HnTrace defaultOpen>
      <HnTraceTrigger>Looked in 2 places</HnTraceTrigger>
      <HnTraceContent>
        <HnTraceStep label="Read the opening hours" detail="2 s">
          <p>Found 3 libraries that are open today.</p>
        </HnTraceStep>
        <HnTraceStep label="Look for the book" detail="5 s" state="error">
          <p>The catalogue did not answer.</p>
        </HnTraceStep>
        <HnTraceStep label="Look for the book again" state="running" />
        <HnTraceStep label="Write the answer" state="pending" />
      </HnTraceContent>
    </HnTrace>
  ),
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
  render: () => (
    <div style={{ inlineSize: '14rem' }}>
      <HnTrace defaultOpen>
        <HnTraceTrigger>
          Compared the services of Lebensmittelversicherungsgesellschaft
        </HnTraceTrigger>
        <HnTraceContent>
          <HnTraceStep
            label="Read https://example.com/a-very-long-address-without-any-space"
            detail="2 s"
          />
          <HnTraceStep label="Write the answer" />
        </HnTraceContent>
      </HnTrace>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trace = canvasElement.querySelector('.hn-trace')
    await expect(trace?.scrollWidth).toBe(trace?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnTrace defaultOpen texts={{ done: 'تم', running: 'جار' }}>
        <HnTraceTrigger>بحثت في مكانين</HnTraceTrigger>
        <HnTraceContent>
          <HnTraceStep label="قراءة ساعات العمل" />
          <HnTraceStep label="كتابة الجواب" state="running" />
        </HnTraceContent>
      </HnTrace>
    </div>
  ),
}
