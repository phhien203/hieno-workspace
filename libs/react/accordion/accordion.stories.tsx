import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnAccordion,
  HnAccordionContent,
  HnAccordionTrigger,
} from '@hieno/react/accordion'

const meta: Meta<typeof HnAccordion> = {
  title: 'Components/Accordion',
  component: HnAccordion,
  subcomponents: { HnAccordionTrigger, HnAccordionContent },
  // accordion.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { include: ['size', 'card', 'border'] },
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<typeof HnAccordion>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: { size: 'medium', card: false, border: false },
  render: (args) => (
    <HnAccordion {...args}>
      <HnAccordionTrigger>How do I get a library card?</HnAccordionTrigger>
      <HnAccordionContent>
        <p>
          Apply on this site, or ask at any library.{' '}
          <a href="#identity">Bring proof of your identity</a>.
        </p>
      </HnAccordionContent>
    </HnAccordion>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', {
      name: 'How do I get a library card?',
    })
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveStyle({ outlineStyle: 'solid' })
    await expect(canvas.queryByRole('region')).toBeNull()

    await userEvent.keyboard('{Enter}')
    await expect(await canvas.findByRole('region')).toBeVisible()
    await userEvent.tab()
    await expect(canvas.getByRole('link')).toHaveFocus()
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await waitFor(() => expect(canvas.queryByRole('region')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
}

export const Open: Story = {
  render: () => (
    <HnAccordion defaultOpen>
      <HnAccordionTrigger>How do I get a library card?</HnAccordionTrigger>
      <HnAccordionContent>
        <p>Apply on this site, or ask at any library.</p>
      </HnAccordionContent>
    </HnAccordion>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region')).toBeVisible()
  },
}

/** Each accordion opens and closes by itself. */
export const Group: Story = {
  render: () => (
    <>
      <HnAccordion defaultOpen>
        <HnAccordionTrigger>Loans</HnAccordionTrigger>
        <HnAccordionContent closeButton={false}>
          <p>You can keep a book for four weeks.</p>
        </HnAccordionContent>
      </HnAccordion>
      <HnAccordion>
        <HnAccordionTrigger>Reservations</HnAccordionTrigger>
        <HnAccordionContent>
          <p>A reservation is free.</p>
        </HnAccordionContent>
      </HnAccordion>
      <HnAccordion>
        <HnAccordionTrigger>Fees</HnAccordionTrigger>
        <HnAccordionContent>
          <p>A late return costs 0.20 euros a day.</p>
        </HnAccordionContent>
      </HnAccordion>
    </>
  ),
}

export const Card: Story = {
  render: () => (
    <div
      style={{
        background: 'var(--hn-color-surface-muted)',
        display: 'grid',
        gap: '1rem',
        padding: '1rem',
      }}
    >
      <HnAccordion card defaultOpen>
        <HnAccordionTrigger>Loans</HnAccordionTrigger>
        <HnAccordionContent>
          <p>You can keep a book for four weeks.</p>
        </HnAccordionContent>
      </HnAccordion>
      <HnAccordion card border defaultOpen>
        <HnAccordionTrigger>Reservations</HnAccordionTrigger>
        <HnAccordionContent>
          <p>A reservation is free.</p>
        </HnAccordionContent>
      </HnAccordion>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <>
      <HnAccordion size="small">
        <HnAccordionTrigger>Small</HnAccordionTrigger>
        <HnAccordionContent>
          <p>Content</p>
        </HnAccordionContent>
      </HnAccordion>
      <HnAccordion size="medium">
        <HnAccordionTrigger>Medium</HnAccordionTrigger>
        <HnAccordionContent>
          <p>Content</p>
        </HnAccordionContent>
      </HnAccordion>
      <HnAccordion size="large">
        <HnAccordionTrigger>Large</HnAccordionTrigger>
        <HnAccordionContent>
          <p>Content</p>
        </HnAccordionContent>
      </HnAccordion>
    </>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnAccordion defaultOpen>
      <HnAccordionTrigger>Loans</HnAccordionTrigger>
      <HnAccordionContent>
        <p>You can keep a book for four weeks.</p>
      </HnAccordionContent>
    </HnAccordion>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ padding: '0.5rem' }}>
      <HnAccordion card border defaultOpen>
        <HnAccordionTrigger>Loans</HnAccordionTrigger>
        <HnAccordionContent>
          <p>You can keep a book for four weeks.</p>
        </HnAccordionContent>
      </HnAccordion>
    </div>
  ),
}

/** Long headings wrap, and the icon keeps its size. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnAccordion>
        <HnAccordionTrigger>
          Donaudampfschifffahrtsgesellschaftskapitän and what else to know about
          old words
        </HnAccordionTrigger>
        <HnAccordionContent>
          <p>Content</p>
        </HnAccordionContent>
      </HnAccordion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-accordion')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnAccordion defaultOpen texts={{ close: 'إغلاق' }}>
        <HnAccordionTrigger>كيف أحصل على بطاقة المكتبة؟</HnAccordionTrigger>
        <HnAccordionContent>
          <p>قدم طلبا على هذا الموقع.</p>
        </HnAccordionContent>
      </HnAccordion>
    </div>
  ),
}
