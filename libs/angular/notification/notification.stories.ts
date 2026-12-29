import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnNotification } from './notification'

const meta: Meta<HnNotification> = {
  title: 'Components/Notification',
  component: HnNotification,
  // notification.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnButton, HnNotification] })],
  parameters: { controls: { exclude: ['texts', 'openChange'] } },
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

type Story = StoryObj<HnNotification>

/** Use the controls to try each input. */
export const Default: Story = {
  args: {
    label: 'New opening hours',
    variant: 'info',
    size: 'medium',
    dismissible: false,
  },
  render: (args) => ({
    props: args,
    template: `<hn-notification [label]="label" [variant]="variant" [size]="size" [dismissible]="dismissible">
  <p>The library closes at 18 on Fridays. <a href="#hours">See all hours</a>.</p>
</hn-notification>`,
  }),
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', {
      name: 'Information New opening hours',
    })
    await expect(region).toBeVisible()
    await expect(region).toHaveStyle({ borderInlineStartWidth: '8px' })
  },
}

export const Success: Story = {
  render: () => ({
    template: `<hn-notification variant="success" label="Application sent"><p>You get an answer in two weeks.</p></hn-notification>`,
  }),
}

export const Alert: Story = {
  render: () => ({
    template: `<hn-notification variant="alert" label="Break in the service"><p>You cannot renew loans on Sunday.</p></hn-notification>`,
  }),
}

export const Error: Story = {
  render: () => ({
    template: `<hn-notification variant="error" label="Application not sent"><p>Try again in a few minutes.</p></hn-notification>`,
  }),
}

/** A small notification shows only the content. Screen readers also get the label. */
export const Small: Story = {
  render: () => ({
    template: `<hn-notification size="small" variant="success" label="Saved" dismissible>Your changes are saved.</hn-notification>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('region', { name: 'Success Saved' }),
    ).toHaveTextContent('Your changes are saved.')
  },
}

export const Large: Story = {
  render: () => ({
    template: `<hn-notification size="large" label="New opening hours"><p>The library closes at 18 on Fridays.</p></hn-notification>`,
  }),
}

/** After people close it, focus goes back to where it was. */
export const Dismissible: Story = {
  render: () => ({
    props: { open: true },
    template: `<button hnButton type="button" (click)="open = true">Show again</button>
<hn-notification label="New opening hours" dismissible [(open)]="open" style="margin-block-start: 1rem">
  <p>The library closes at 18 on Fridays.</p>
</hn-notification>`,
  }),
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
  render: () => ({
    props: { open: false },
    template: `<div style="block-size: 12rem">
  <button hnButton type="button" (click)="open = true">Save</button>
</div>
<hn-notification position="top-end" variant="success" label="Saved" dismissible [(open)]="open">
  Your changes are saved.
</hn-notification>`,
  }),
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
  render: () => ({
    props: { open: true },
    template: `<div style="block-size: 12rem">
  <button hnButton type="button" (click)="open = true">Show again</button>
</div>
<hn-notification position="bottom-start" label="Copied" autoClose dismissible [(open)]="open">
  The address is on the clipboard.
</hn-notification>`,
  }),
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
  render: () => ({
    template: `<div style="block-size: 15rem"></div>
<hn-notification position="top-start" label="Top start" />
<hn-notification position="top-center" label="Top center" />
<hn-notification position="top-end" label="Top end" />
<hn-notification position="bottom-start" label="Bottom start" />
<hn-notification position="bottom-center" label="Bottom center" />
<hn-notification position="bottom-end" label="Bottom end" />`,
  }),
}

/** A summary of errors takes focus when it appears. */
export const Autofocus: Story = {
  render: () => ({
    props: { open: false },
    template: `<hn-notification variant="error" label="Correct two answers" autofocus [(open)]="open" style="margin-block-end: 1rem">
  <ul>
    <li><a href="#name">Write your name</a></li>
    <li><a href="#email">Write your email address</a></li>
  </ul>
</hn-notification>
<button hnButton type="button" (click)="open = true">Send</button>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(canvas.getByRole('heading')).toHaveFocus())
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-notification label="New opening hours" dismissible><p>The library closes at 18 on Fridays.</p></hn-notification>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<hn-notification label="New opening hours" dismissible><p>The library closes at 18 on Fridays.</p></hn-notification>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 18rem">
  <hn-notification label="Donaudampfschifffahrtsgesellschaft is closed until further notice" dismissible>
    <p>Donaudampfschifffahrtsgesellschaftskapitän</p>
  </hn-notification>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('hn-notification')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-notification variant="success" label="تم إرسال الطلب" dismissible [texts]="{ close: 'إغلاق', success: 'نجاح' }">
    <p>ستحصل على رد خلال أسبوعين.</p>
  </hn-notification>
</div>`,
  }),
}
