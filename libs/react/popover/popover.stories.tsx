import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import {
  HnPopover,
  HnPopoverTrigger,
  HnPopoverContent,
  HnPopoverHeader,
  HnPopoverHeading,
  HnPopoverBody,
  HnPopoverClose,
} from '@hieno/react/popover'

const meta: Meta<typeof HnPopover> = {
  title: 'Components/Popover',
  component: HnPopover,
  subcomponents: {
    HnPopoverTrigger,
    HnPopoverContent,
    HnPopoverHeader,
    HnPopoverHeading,
    HnPopoverBody,
    HnPopoverClose,
  },
  // popover.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    docs: { story: { inline: false, height: '320px' } },
  },
}

export default meta

type Story = StoryObj<typeof HnPopover>

const popover = () => screen.findByRole('dialog')

/** Focus moves to the heading, and back to the button. */
export const Default: Story = {
  render: () => (
    <HnPopover>
      <HnPopoverTrigger render={<HnButton type="button" variant="secondary" />}>
        Rename
      </HnPopoverTrigger>
      <HnPopoverContent>
        <HnPopoverHeader>
          <HnPopoverHeading>Rename the list</HnPopoverHeading>
        </HnPopoverHeader>
        <HnPopoverBody>
          <HnField>
            <HnLabel>Name</HnLabel>
            <HnInput defaultValue="Holiday" />
          </HnField>
        </HnPopoverBody>
      </HnPopoverContent>
    </HnPopover>
  ),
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
  render: () => (
    <div style={{ blockSize: '16rem' }}>
      <HnPopover defaultOpen>
        <HnPopoverTrigger
          render={<HnButton type="button" variant="secondary" />}
        >
          Rename
        </HnPopoverTrigger>
        <HnPopoverContent>
          <HnPopoverHeader>
            <HnPopoverHeading>Rename the list</HnPopoverHeading>
          </HnPopoverHeader>
          <HnPopoverBody>
            <HnField>
              <HnLabel>Name</HnLabel>
              <HnInput defaultValue="Holiday" />
            </HnField>
          </HnPopoverBody>
        </HnPopoverContent>
      </HnPopover>
    </div>
  ),
  play: async () => {
    await expect(await popover()).toBeVisible()
  },
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ blockSize: '24rem' }}>
      <HnPopover defaultOpen>
        <HnPopoverTrigger
          render={<HnButton type="button" variant="secondary" />}
        >
          About
        </HnPopoverTrigger>
        <HnPopoverContent>
          <HnPopoverHeader>
            <HnPopoverHeading>
              The Donaudampfschifffahrtsgesellschaftskapitän library
            </HnPopoverHeading>
          </HnPopoverHeader>
          <HnPopoverBody>
            <p>
              You are responsible for everything that you borrow with your card.
              Tell the library at once when you lose the card.
            </p>
          </HnPopoverBody>
        </HnPopoverContent>
      </HnPopover>
    </div>
  ),
  play: async () => {
    const panel = await popover()
    await expect(panel.scrollWidth).toBe(panel.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ blockSize: '14rem' }}>
      <HnPopover defaultOpen texts={{ close: 'إغلاق' }}>
        <HnPopoverTrigger
          render={<HnButton type="button" variant="secondary" />}
        >
          حول
        </HnPopoverTrigger>
        <HnPopoverContent>
          <HnPopoverHeader>
            <HnPopoverHeading>حول المكتبة</HnPopoverHeading>
          </HnPopoverHeader>
          <HnPopoverBody>
            <p>المكتبة مفتوحة كل يوم.</p>
          </HnPopoverBody>
        </HnPopoverContent>
      </HnPopover>
    </div>
  ),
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
