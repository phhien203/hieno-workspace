import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnCheckbox } from '@hieno/react/checkbox'
import {
  HnDialogActions,
  HnDialogBody,
  HnDialogClose,
  HnDialogHeader,
  HnDialogHeading,
  HnDialogTrigger,
} from '@hieno/react/dialog'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnSheet, HnSheetContent } from '@hieno/react/sheet'

const meta: Meta<typeof HnSheet> = {
  title: 'Components/Sheet',
  component: HnSheet,
  subcomponents: {
    HnSheetContent,
    HnDialogTrigger,
    HnDialogHeader,
    HnDialogHeading,
    HnDialogBody,
    HnDialogActions,
    HnDialogClose,
  },
  // sheet.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    // Open sheets would cover the documentation page.
    docs: { story: { inline: false, height: '480px' } },
  },
}

export default meta

type Story = StoryObj<typeof HnSheet>

const sheet = async () =>
  (await screen.findByRole('dialog')).querySelector<HTMLElement>(
    '.hn-sheet',
  ) as HTMLElement

/** Focus moves to the heading, stays in the sheet, and goes back to the button. */
export const Default: Story = {
  render: () => (
    <HnSheet>
      <HnDialogTrigger render={<HnButton type="button" variant="secondary" />}>
        Filters
      </HnDialogTrigger>
      <HnSheetContent>
        <HnDialogHeader>
          <HnDialogHeading>Filters</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <HnField>
            <HnCheckbox />
            <HnLabel>Open now</HnLabel>
          </HnField>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Show the libraries
          </HnDialogClose>
        </HnDialogActions>
      </HnSheetContent>
    </HnSheet>
  ),
  play: async ({ canvasElement }) => {
    const opener = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await expect(opener).toHaveFocus()
    await expect(opener).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    const dialog = await screen.findByRole('dialog')
    await expect(dialog).toHaveAccessibleName('Filters')
    await waitFor(() =>
      expect(within(dialog).getByRole('heading')).toHaveFocus(),
    )
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(opener).toHaveFocus()
    opener.blur()
  },
}

export const Open: Story = {
  render: () => (
    <HnSheet defaultOpen>
      <HnSheetContent>
        <HnDialogHeader>
          <HnDialogHeading>Filters</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <HnField>
            <HnCheckbox />
            <HnLabel>Open now</HnLabel>
          </HnField>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Show the libraries
          </HnDialogClose>
        </HnDialogActions>
      </HnSheetContent>
    </HnSheet>
  ),
  play: async () => {
    const box = (await sheet()).getBoundingClientRect()
    await expect(box.right).toBe(innerWidth)
    await expect(box.top).toBe(0)
    await expect(box.height).toBe(innerHeight)
  },
}

/** At the start, such as for a navigation. */
export const Start: Story = {
  render: () => (
    <HnSheet defaultOpen>
      <HnSheetContent side="start">
        <HnDialogHeader>
          <HnDialogHeading>Libraries</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <p>Oulu</p>
          <p>Turku</p>
        </HnDialogBody>
      </HnSheetContent>
    </HnSheet>
  ),
  play: async () => {
    await expect((await sheet()).getBoundingClientRect().left).toBe(0)
  },
}

/** The content scrolls. The heading and the buttons stay. */
export const LongTexts: Story = {
  render: () => (
    <HnSheet defaultOpen>
      <HnSheetContent>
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
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Accept
          </HnDialogClose>
        </HnDialogActions>
      </HnSheetContent>
    </HnSheet>
  ),
  play: async () => {
    const content = (await sheet()).querySelector('.hn-dialog-content')
    await waitFor(() => expect(content).toHaveAttribute('tabindex', '0'))
  },
}

/** The end is on the left. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnSheet defaultOpen texts={{ close: 'إغلاق' }}>
        <HnSheetContent>
          <HnDialogHeader>
            <HnDialogHeading>التصفية</HnDialogHeading>
          </HnDialogHeader>
          <HnDialogBody>
            <p>مفتوح الآن</p>
          </HnDialogBody>
        </HnSheetContent>
      </HnSheet>
    </div>
  ),
  play: async () => {
    await expect((await sheet()).getBoundingClientRect().left).toBe(0)
  },
}
