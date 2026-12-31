import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnNotification } from '@hieno/react/notification'

const meta: Meta<typeof HnNotification> = {
  title: 'Components/Notification',
  component: HnNotification,
  // notification.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['texts', 'onOpenChange'] } },
  argTypes: {
    variant: {
      control: 'select',
      options: ['info', 'success', 'alert', 'error'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

// Otherwise they are on top of the documentation page.
const inFrame = { docs: { story: { inline: false, height: '260px' } } }

export default meta

type Story = StoryObj<typeof HnNotification>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: {
    label: 'New opening hours',
    variant: 'info',
    size: 'medium',
    dismissible: false,
  },
  render: (args) => (
    <HnNotification {...args}>
      <p>
        The library closes at 18 on Fridays. <a href="#hours">See all hours</a>.
      </p>
    </HnNotification>
  ),
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', {
      name: 'Information New opening hours',
    })
    await expect(region).toBeVisible()
    await expect(region).toHaveStyle({ borderInlineStartWidth: '8px' })
  },
}

export const Success: Story = {
  render: () => (
    <HnNotification variant="success" label="Application sent">
      <p>You get an answer in two weeks.</p>
    </HnNotification>
  ),
}

export const Alert: Story = {
  render: () => (
    <HnNotification variant="alert" label="Break in the service">
      <p>You cannot renew loans on Sunday.</p>
    </HnNotification>
  ),
}

export const Error: Story = {
  render: () => (
    <HnNotification variant="error" label="Application not sent">
      <p>Try again in a few minutes.</p>
    </HnNotification>
  ),
}

/** A small notification shows only the content. Screen readers also get the label. */
export const Small: Story = {
  render: () => (
    <HnNotification size="small" variant="success" label="Saved" dismissible>
      Your changes are saved.
    </HnNotification>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('region', { name: 'Success Saved' }),
    ).toHaveTextContent('Your changes are saved.')
  },
}

export const Large: Story = {
  render: () => (
    <HnNotification size="large" label="New opening hours">
      <p>The library closes at 18 on Fridays.</p>
    </HnNotification>
  ),
}

/** After people close it, focus goes back to where it was. */
export const Dismissible: Story = {
  render: function Dismissible() {
    const [open, setOpen] = useState(true)
    return (
      <>
        <HnButton type="button" onClick={() => setOpen(true)}>
          Show again
        </HnButton>
        <HnNotification
          label="New opening hours"
          dismissible
          open={open}
          onOpenChange={setOpen}
          style={{ marginBlockStart: '1rem' }}
        >
          <p>The library closes at 18 on Fridays.</p>
        </HnNotification>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Show again' })
    await userEvent.tab()
    await userEvent.tab()
    const close = canvas.getByRole('button', { name: 'Close' })
    await expect(close).toHaveFocus()
    await expect(close).toHaveStyle({ outlineStyle: 'solid' })

    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.queryByRole('region')).toBeNull())
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(await canvas.findByRole('region')).toBeVisible()
  },
}

/** A notification on top of the page is a live region, which screen readers say at once. */
export const Toast: Story = {
  parameters: inFrame,
  render: function Toast() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <div style={{ blockSize: '12rem' }}>
          <HnButton type="button" onClick={() => setOpen(true)}>
            Save
          </HnButton>
        </div>
        <HnNotification
          position="top-end"
          variant="success"
          label="Saved"
          dismissible
          open={open}
          onOpenChange={setOpen}
        >
          Your changes are saved.
        </HnNotification>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const region = canvas.getByRole('status')
    await expect(region).toHaveTextContent('')
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(region).toHaveTextContent('Your changes are saved.'),
    )
    await expect(canvas.getByRole('button', { name: 'Save' })).toHaveFocus()
  },
}

/** It closes itself, but waits while people point at it or have focus in it. */
export const AutoClose: Story = {
  parameters: inFrame,
  render: function AutoClose() {
    const [open, setOpen] = useState(true)
    return (
      <>
        <div style={{ blockSize: '12rem' }}>
          <HnButton type="button" onClick={() => setOpen(true)}>
            Show again
          </HnButton>
        </div>
        <HnNotification
          position="bottom-start"
          label="Copied"
          autoClose
          dismissible
          open={open}
          onOpenChange={setOpen}
        >
          The address is on the clipboard.
        </HnNotification>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const close = await within(canvasElement).findByRole('button', {
      name: 'Close',
    })
    await userEvent.tab()
    await userEvent.tab()
    await expect(close).toHaveFocus()
    await waitFor(() =>
      expect(
        canvasElement.querySelector('.hn-notification-progress'),
      ).toBeNull(),
    )
  },
}

/** The six places. Use one of them in an app. */
export const Positions: Story = {
  parameters: inFrame,
  render: () => (
    <>
      <div style={{ blockSize: '15rem' }} />
      <HnNotification position="top-start" label="Top start" />
      <HnNotification position="top-center" label="Top center" />
      <HnNotification position="top-end" label="Top end" />
      <HnNotification position="bottom-start" label="Bottom start" />
      <HnNotification position="bottom-center" label="Bottom center" />
      <HnNotification position="bottom-end" label="Bottom end" />
    </>
  ),
}

/** A summary of errors takes focus when it appears. */
export const Autofocus: Story = {
  render: function Autofocus() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <HnNotification
          variant="error"
          label="Correct two answers"
          autoFocus
          open={open}
          onOpenChange={setOpen}
          style={{ marginBlockEnd: '1rem' }}
        >
          <ul>
            <li>
              <a href="#name">Write your name</a>
            </li>
            <li>
              <a href="#email">Write your email address</a>
            </li>
          </ul>
        </HnNotification>
        <HnButton type="button" onClick={() => setOpen(true)}>
          Send
        </HnButton>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(canvas.getByRole('heading')).toHaveFocus())
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnNotification label="New opening hours" dismissible>
      <p>The library closes at 18 on Fridays.</p>
    </HnNotification>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnNotification label="New opening hours" dismissible>
      <p>The library closes at 18 on Fridays.</p>
    </HnNotification>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '18rem' }}>
      <HnNotification
        label="Donaudampfschifffahrtsgesellschaft is closed until further notice"
        dismissible
      >
        <p>Donaudampfschifffahrtsgesellschaftskapitän</p>
      </HnNotification>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-notification')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnNotification
        variant="success"
        label="تم إرسال الطلب"
        dismissible
        texts={{ close: 'إغلاق', success: 'نجاح' }}
      >
        <p>ستحصل على رد خلال أسبوعين.</p>
      </HnNotification>
    </div>
  ),
}
