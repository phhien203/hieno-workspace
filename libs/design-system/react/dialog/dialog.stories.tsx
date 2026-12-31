import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnField, HnLabel } from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import {
  HnDialog,
  HnDialogActions,
  HnDialogBody,
  HnDialogClose,
  HnDialogContent,
  HnDialogDescription,
  HnDialogHeader,
  HnDialogHeading,
  HnDialogTrigger,
} from '@hieno/react/dialog'

const meta: Meta<typeof HnDialog> = {
  title: 'Components/Dialog',
  component: HnDialog,
  subcomponents: {
    HnDialogTrigger,
    HnDialogContent,
    HnDialogHeader,
    HnDialogHeading,
    HnDialogBody,
    HnDialogDescription,
    HnDialogActions,
    HnDialogClose,
  },
  // dialog.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    // Open dialogs would cover the documentation page.
    docs: { story: { inline: false, height: '480px' } },
  },
}

export default meta

type Story = StoryObj<typeof HnDialog>

const isOpen = () => screen.findByRole('dialog')

/** Focus moves to the heading, stays in the dialog, and goes back to the button. */
export const Default: Story = {
  render: () => (
    <HnDialog>
      <HnDialogTrigger render={<HnButton type="button" />}>
        Renew loans
      </HnDialogTrigger>
      <HnDialogContent>
        <HnDialogHeader>
          <HnDialogHeading>Renew your loans?</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <HnDialogDescription>
            You can keep the books for four more weeks.
          </HnDialogDescription>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Renew
          </HnDialogClose>
          <HnDialogClose
            render={<HnButton type="button" variant="secondary" />}
          >
            Cancel
          </HnDialogClose>
        </HnDialogActions>
      </HnDialogContent>
    </HnDialog>
  ),
  play: async ({ canvasElement }) => {
    const opener = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const dialog = await isOpen()
    await expect(dialog).toHaveAccessibleName('Renew your loans?')
    await expect(dialog).toHaveAccessibleDescription(
      'You can keep the books for four more weeks.',
    )
    await waitFor(() =>
      expect(within(dialog).getByRole('heading')).toHaveFocus(),
    )

    await userEvent.tab()
    const close = within(dialog).getByRole('button', { name: 'Close' })
    await expect(close).toHaveFocus()
    await expect(close).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(opener).toHaveFocus()
  },
}

export const Open: Story = {
  render: () => (
    <HnDialog defaultOpen>
      <HnDialogTrigger render={<HnButton type="button" />}>
        Renew loans
      </HnDialogTrigger>
      <HnDialogContent>
        <HnDialogHeader>
          <HnDialogHeading>Renew your loans?</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <HnDialogDescription>
            You can keep the books for four more weeks.
          </HnDialogDescription>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Renew
          </HnDialogClose>
          <HnDialogClose
            render={<HnButton type="button" variant="secondary" />}
          >
            Cancel
          </HnDialogClose>
        </HnDialogActions>
      </HnDialogContent>
    </HnDialog>
  ),
  play: async () => {
    await expect(await isOpen()).toBeVisible()
  },
}

/** For something that people cannot undo. The button says what happens. */
export const Danger: Story = {
  render: () => (
    <HnDialog defaultOpen>
      <HnDialogTrigger render={<HnButton type="button" />}>
        Delete
      </HnDialogTrigger>
      <HnDialogContent variant="danger">
        <HnDialogHeader>
          <HnDialogHeading>Delete the application?</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <HnDialogDescription>You cannot get it back.</HnDialogDescription>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" variant="danger" />}>
            Delete
          </HnDialogClose>
          <HnDialogClose
            render={<HnButton type="button" variant="secondary" />}
          >
            Keep it
          </HnDialogClose>
        </HnDialogActions>
      </HnDialogContent>
    </HnDialog>
  ),
  play: async () => {
    await expect((await isOpen()).querySelector('.hn-dialog')).toHaveStyle({
      borderTopColor: 'rgb(176, 16, 56)',
    })
  },
}

/** People have to choose. `Escape` does not close it, and there is no button in the corner. */
export const NotDismissible: Story = {
  render: () => (
    <HnDialog defaultOpen dismissible={false}>
      <HnDialogTrigger render={<HnButton type="button" />}>
        Log out
      </HnDialogTrigger>
      <HnDialogContent>
        <HnDialogHeader>
          <HnDialogHeading>Do you want to continue?</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <HnDialogDescription>
            We log you out in two minutes.
          </HnDialogDescription>
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Continue
          </HnDialogClose>
          <HnDialogClose
            render={<HnButton type="button" variant="secondary" />}
          >
            Log out
          </HnDialogClose>
        </HnDialogActions>
      </HnDialogContent>
    </HnDialog>
  ),
  play: async () => {
    const dialog = await isOpen()
    await expect(
      within(dialog).queryByRole('button', { name: 'Close' }),
    ).toBeNull()
    await userEvent.keyboard('{Escape}')
    await expect(dialog).toBeVisible()
  },
}

export const Form: Story = {
  render: function Form() {
    const [open, setOpen] = useState(true)
    return (
      <HnDialog open={open} onOpenChange={setOpen}>
        <HnDialogTrigger render={<HnButton type="button" />}>
          Rename
        </HnDialogTrigger>
        <HnDialogContent>
          <HnDialogHeader>
            <HnDialogHeading>Rename the list</HnDialogHeading>
          </HnDialogHeader>
          <HnDialogBody>
            <form
              id="rename"
              onSubmit={(event) => {
                event.preventDefault()
                setOpen(false)
              }}
            >
              <HnField>
                <HnLabel>Name</HnLabel>
                <HnInput />
              </HnField>
            </form>
          </HnDialogBody>
          <HnDialogActions>
            <HnButton type="submit" form="rename">
              Rename
            </HnButton>
          </HnDialogActions>
        </HnDialogContent>
      </HnDialog>
    )
  },
  play: async () => {
    const dialog = await isOpen()
    await expect(
      within(dialog).getByRole('textbox', { name: 'Name' }),
    ).toBeVisible()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  parameters: { pseudo: { rootSelector: 'body' } },
  render: () => (
    <HnDialog defaultOpen>
      <HnDialogContent>
        <HnDialogHeader>
          <HnDialogHeading>Renew your loans?</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <p>You can keep the books for four more weeks.</p>
        </HnDialogBody>
      </HnDialogContent>
    </HnDialog>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  parameters: { pseudo: { rootSelector: 'body' } },
  render: () => (
    <HnDialog defaultOpen>
      <HnDialogContent>
        <HnDialogHeader>
          <HnDialogHeading>Renew your loans?</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <p>You can keep the books for four more weeks.</p>
        </HnDialogBody>
      </HnDialogContent>
    </HnDialog>
  ),
}

/** The content scrolls, also with the keyboard. The heading and the buttons stay. */
export const LongTexts: Story = {
  render: () => (
    <HnDialog defaultOpen>
      <HnDialogTrigger render={<HnButton type="button" />}>
        Terms
      </HnDialogTrigger>
      <HnDialogContent>
        <HnDialogHeader>
          <HnDialogHeading>
            Terms of the Donaudampfschifffahrtsgesellschaftskapitän library
          </HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          {Array.from({ length: 12 }, (_, index) => (
            <p key={index}>
              {index + 1}. You are responsible for everything that you borrow
              with your card. Tell the library at once when you lose the card.
            </p>
          ))}
        </HnDialogBody>
        <HnDialogActions>
          <HnDialogClose render={<HnButton type="button" />}>
            Accept
          </HnDialogClose>
        </HnDialogActions>
      </HnDialogContent>
    </HnDialog>
  ),
  play: async () => {
    const dialog = await isOpen()
    const content = dialog.querySelector('.hn-dialog-content')
    await waitFor(() => expect(content).toHaveAttribute('tabindex', '0'))
    await expect(dialog.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      innerHeight,
    )
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnDialog defaultOpen texts={{ close: 'إغلاق' }}>
        <HnDialogTrigger render={<HnButton type="button" />}>
          تجديد
        </HnDialogTrigger>
        <HnDialogContent>
          <HnDialogHeader>
            <HnDialogHeading>هل تريد تجديد القروض؟</HnDialogHeading>
          </HnDialogHeader>
          <HnDialogBody>
            <p>يمكنك الاحتفاظ بالكتب أربعة أسابيع أخرى.</p>
          </HnDialogBody>
          <HnDialogActions>
            <HnDialogClose render={<HnButton type="button" />}>
              تجديد
            </HnDialogClose>
            <HnDialogClose
              render={<HnButton type="button" variant="secondary" />}
            >
              إلغاء
            </HnDialogClose>
          </HnDialogActions>
        </HnDialogContent>
      </HnDialog>
    </div>
  ),
  play: async () => {
    await expect((await isOpen()).querySelector('.hn-dialog')).toHaveAttribute(
      'dir',
      'rtl',
    )
  },
}
