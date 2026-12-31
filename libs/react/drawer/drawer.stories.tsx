import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import {
  HnDialogActions,
  HnDialogBody,
  HnDialogClose,
  HnDialogHeader,
  HnDialogHeading,
  HnDialogTrigger,
} from '@hieno/react/dialog'
import { HnDrawer, HnDrawerContent } from '@hieno/react/drawer'

const meta: Meta<typeof HnDrawer> = {
  title: 'Components/Drawer',
  component: HnDrawer,
  subcomponents: {
    HnDrawerContent,
    HnDialogTrigger,
    HnDialogHeader,
    HnDialogHeading,
    HnDialogBody,
    HnDialogActions,
    HnDialogClose,
  },
  // drawer.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    // Open drawers would cover the documentation page.
    docs: { story: { inline: false, height: '480px' } },
  },
}

export default meta

type Story = StoryObj<typeof HnDrawer>

const drawer = async () =>
  (await screen.findByRole('dialog')).querySelector<HTMLElement>(
    '.hn-drawer',
  ) as HTMLElement

/** Everything also works without dragging. */
export const Default: Story = {
  render: () => (
    <HnDrawer>
      <HnDialogTrigger render={<HnButton type="button" variant="secondary" />}>
        Opening hours
      </HnDialogTrigger>
      <HnDrawerContent>
        <HnDialogHeader>
          <HnDialogHeading>Opening hours</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <p>Every day from 8 to 20.</p>
        </HnDialogBody>
      </HnDrawerContent>
    </HnDrawer>
  ),
  play: async ({ canvasElement }) => {
    const opener = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await expect(opener).toHaveFocus()
    await expect(opener).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    const dialog = await screen.findByRole('dialog')
    await expect(dialog).toHaveAccessibleName('Opening hours')
    await waitFor(() =>
      expect(within(dialog).getByRole('heading')).toHaveFocus(),
    )
    await userEvent.tab()
    await expect(
      within(dialog).getByRole('button', { name: 'Close' }),
    ).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(opener).toHaveFocus()
    opener.blur()
  },
}

export const Open: Story = {
  render: () => (
    <HnDrawer defaultOpen>
      <HnDrawerContent>
        <HnDialogHeader>
          <HnDialogHeading>Opening hours</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <p>Every day from 8 to 20.</p>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Book a room
          </HnDialogClose>
        </HnDialogActions>
      </HnDrawerContent>
    </HnDrawer>
  ),
  play: async () => {
    await expect((await drawer()).getBoundingClientRect().bottom).toBe(
      innerHeight,
    )
  },
}

/** People have to choose. There is nothing to drag. */
export const NotDismissible: Story = {
  render: () => (
    <HnDrawer defaultOpen dismissible={false}>
      <HnDrawerContent>
        <HnDialogHeader>
          <HnDialogHeading>Do you want to continue?</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <p>We log you out in two minutes.</p>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Continue
          </HnDialogClose>
        </HnDialogActions>
      </HnDrawerContent>
    </HnDrawer>
  ),
  play: async () => {
    const panel = await drawer()
    await expect(panel.querySelector('.hn-drawer-handle')).toBeNull()
    await userEvent.keyboard('{Escape}')
    await expect(panel).toBeVisible()
  },
}

/** A part of the page stays visible. */
export const LongTexts: Story = {
  render: () => (
    <HnDrawer defaultOpen>
      <HnDrawerContent>
        <HnDialogHeader>
          <HnDialogHeading>
            Terms of the Donaudampfschifffahrtsgesellschaftskapitän library
          </HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          {Array.from({ length: 20 }, (_, index) => (
            <p key={index}>
              {index + 1}. You are responsible for everything that you borrow
              with your card.
            </p>
          ))}
        </HnDialogBody>
      </HnDrawerContent>
    </HnDrawer>
  ),
  play: async () => {
    const panel = await drawer()
    await expect(panel.getBoundingClientRect().top).toBeGreaterThan(0)
    const content = panel.querySelector('.hn-dialog-content')
    await waitFor(() => expect(content).toHaveAttribute('tabindex', '0'))
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnDrawer defaultOpen texts={{ close: 'إغلاق' }}>
        <HnDrawerContent>
          <HnDialogHeader>
            <HnDialogHeading>ساعات العمل</HnDialogHeading>
          </HnDialogHeader>
          <HnDialogBody>
            <p>كل يوم.</p>
          </HnDialogBody>
        </HnDrawerContent>
      </HnDrawer>
    </div>
  ),
  play: async () => {
    await expect(await drawer()).toHaveAttribute('dir', 'rtl')
  },
}
