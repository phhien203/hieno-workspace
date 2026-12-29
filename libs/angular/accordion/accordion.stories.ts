import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnAccordion } from './accordion'

const meta: Meta<HnAccordion> = {
  title: 'Components/Accordion',
  component: HnAccordion,
  // accordion.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnAccordion] })],
  parameters: { controls: { exclude: ['texts', 'openChange'] } },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    headingLevel: { control: 'select', options: [2, 3, 4, 5, 6] },
  },
}

export default meta

type Story = StoryObj<HnAccordion>

/** Use the controls to try each input. */
export const Default: Story = {
  args: {
    heading: 'How do I get a library card?',
    headingLevel: 2,
    size: 'medium',
    card: false,
    border: false,
    closeButton: true,
  },
  render: (args) => ({
    props: args,
    template: `<hn-accordion [heading]="heading" [headingLevel]="headingLevel" [size]="size" [card]="card" [border]="border" [closeButton]="closeButton">
  <p>Apply on this site, or ask at any library. <a href="#identity">Bring proof of your identity</a>.</p>
</hn-accordion>`,
  }),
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
  render: () => ({
    template: `<hn-accordion heading="How do I get a library card?" [open]="true">
  <p>Apply on this site, or ask at any library.</p>
</hn-accordion>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region')).toBeVisible()
  },
}

/** Each accordion opens and closes by itself. */
export const Group: Story = {
  render: () => ({
    template: `<hn-accordion heading="Loans" [open]="true" [closeButton]="false"><p>You can keep a book for four weeks.</p></hn-accordion>
<hn-accordion heading="Reservations"><p>A reservation is free.</p></hn-accordion>
<hn-accordion heading="Fees"><p>A late return costs 0.20 euros a day.</p></hn-accordion>`,
  }),
}

export const Card: Story = {
  render: () => ({
    template: `<div style="background: var(--hn-color-surface-muted); display: grid; gap: 1rem; padding: 1rem">
  <hn-accordion card heading="Loans" [open]="true"><p>You can keep a book for four weeks.</p></hn-accordion>
  <hn-accordion card border heading="Reservations" [open]="true"><p>A reservation is free.</p></hn-accordion>
</div>`,
  }),
}

export const Sizes: Story = {
  render: () => ({
    template: `<hn-accordion size="small" heading="Small"><p>Content</p></hn-accordion>
<hn-accordion size="medium" heading="Medium"><p>Content</p></hn-accordion>
<hn-accordion size="large" heading="Large"><p>Content</p></hn-accordion>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-accordion heading="Loans" [open]="true"><p>You can keep a book for four weeks.</p></hn-accordion>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div style="padding: 0.5rem">
  <hn-accordion card border heading="Loans" [open]="true"><p>You can keep a book for four weeks.</p></hn-accordion>
</div>`,
  }),
}

/** Long headings wrap, and the icon keeps its size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-accordion heading="Donaudampfschifffahrtsgesellschaftskapitän and what else to know about old words"><p>Content</p></hn-accordion>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('hn-accordion')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-accordion heading="كيف أحصل على بطاقة المكتبة؟" [open]="true" [texts]="{ close: 'إغلاق' }"><p>قدم طلبا على هذا الموقع.</p></hn-accordion>
</div>`,
  }),
}
