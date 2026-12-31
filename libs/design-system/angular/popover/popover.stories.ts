import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnPopover, HnPopoverFor } from './popover'

const meta: Meta<HnPopover> = {
  title: 'Components/Popover',
  component: HnPopover,
  subcomponents: { HnPopoverFor },
  // popover.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnButton, HnField, HnInput, HnLabel, HnPopover, HnPopoverFor],
    }),
  ],
  parameters: {
    controls: { disable: true },
    docs: { story: { inline: false, height: '320px' } },
  },
}

export default meta

type Story = StoryObj<HnPopover>

const popover = () => screen.findByRole('dialog')

/** Focus moves to the heading, and back to the button. */
export const Default: Story = {
  render: () => ({
    template: `<button hnButton type="button" variant="secondary" [hnPopoverFor]="list">Rename</button>
<hn-popover #list heading="Rename the list">
  <hn-field>
    <label hnLabel>Name</label>
    <input hnInput value="Holiday" />
  </hn-field>
</hn-popover>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    const panel = await popover()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toHaveAccessibleName('Rename the list')
    await waitFor(() =>
      expect(within(panel).getByRole('heading')).toHaveFocus(),
    )
    await userEvent.tab()
    await expect(
      within(panel).getByRole('button', { name: 'Close' }),
    ).toHaveFocus()
    await userEvent.tab()
    await expect(within(panel).getByRole('textbox')).toHaveFocus()

    // After the last control, people are back at the button.
    await userEvent.tab()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(button).toHaveFocus()

    await userEvent.keyboard(' ')
    await popover()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(button).toHaveFocus()
    button.blur()
  },
}

export const Open: Story = {
  render: () => ({
    template: `<div style="block-size: 16rem">
  <button hnButton type="button" variant="secondary" [hnPopoverFor]="list">Rename</button>
</div>
<hn-popover #list heading="Rename the list" [open]="true">
  <hn-field>
    <label hnLabel>Name</label>
    <input hnInput value="Holiday" />
  </hn-field>
</hn-popover>`,
  }),
  play: async () => {
    await expect(await popover()).toBeVisible()
  },
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="block-size: 24rem">
  <button hnButton type="button" variant="secondary" [hnPopoverFor]="about">About</button>
</div>
<hn-popover #about heading="The Donaudampfschifffahrtsgesellschaftskapitän library" [open]="true">
  <p>You are responsible for everything that you borrow with your card. Tell the library at once when you lose the card.</p>
</hn-popover>`,
  }),
  play: async () => {
    const panel = await popover()
    await expect(panel.scrollWidth).toBe(panel.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="block-size: 14rem">
  <button hnButton type="button" variant="secondary" [hnPopoverFor]="about">حول</button>
  <hn-popover #about heading="حول المكتبة" [open]="true" [texts]="{ close: 'إغلاق' }"><p>المكتبة مفتوحة كل يوم.</p></hn-popover>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const panel = await popover()
    await expect(panel).toHaveAttribute('dir', 'rtl')
    const button = within(canvasElement).getByRole('button')
    await waitFor(() =>
      expect(
        Math.abs(
          panel.getBoundingClientRect().right -
            button.getBoundingClientRect().right,
        ),
      ).toBeLessThan(1),
    )
  },
}
