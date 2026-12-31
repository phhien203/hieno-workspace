import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnDialogActions } from '@hieno/angular/dialog'
import { HnDrawer } from './drawer'

const meta: Meta<HnDrawer> = {
  title: 'Components/Drawer',
  component: HnDrawer,
  subcomponents: { HnDialogActions },
  // drawer.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnButton, HnDialogActions, HnDrawer] }),
  ],
  parameters: {
    controls: { disable: true },
    // Open drawers would cover the documentation page.
    docs: { story: { inline: false, height: '480px' } },
  },
}

export default meta

type Story = StoryObj<HnDrawer>

const drawer = async () =>
  (await screen.findByRole('dialog')).querySelector<HTMLElement>(
    '.hn-drawer',
  ) as HTMLElement

/** Everything also works without dragging. */
export const Default: Story = {
  render: () => ({
    props: { open: false },
    template: `<button hnButton type="button" variant="secondary" (click)="open = true">Opening hours</button>
<hn-drawer heading="Opening hours" [(open)]="open"><p>Every day from 8 to 20.</p></hn-drawer>`,
  }),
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
  render: () => ({
    props: { open: true },
    template: `<hn-drawer heading="Opening hours" [(open)]="open">
  <p>Every day from 8 to 20.</p>
  <div hnDialogActions><button hnButton type="button" (click)="open = false">Book a room</button></div>
</hn-drawer>`,
  }),
  play: async () => {
    await expect((await drawer()).getBoundingClientRect().bottom).toBe(
      innerHeight,
    )
  },
}

/** People have to choose. There is nothing to drag. */
export const NotDismissible: Story = {
  render: () => ({
    props: { open: true },
    template: `<hn-drawer heading="Do you want to continue?" [dismissible]="false" [(open)]="open">
  <p>We log you out in two minutes.</p>
  <div hnDialogActions><button hnButton type="button" (click)="open = false">Continue</button></div>
</hn-drawer>`,
  }),
  play: async () => {
    const panel = await drawer()
    await expect(panel.querySelector('.hn-drawer-handle')).toBeNull()
    await userEvent.keyboard('{Escape}')
    await expect(panel).toBeVisible()
  },
}

/** A part of the page stays visible. */
export const LongTexts: Story = {
  render: () => ({
    props: { paragraphs: Array.from({ length: 20 }, (_, index) => index + 1) },
    template: `<hn-drawer heading="Terms of the Donaudampfschifffahrtsgesellschaftskapitän library" [open]="true">
  @for (paragraph of paragraphs; track paragraph) {
    <p>{{ paragraph }}. You are responsible for everything that you borrow with your card.</p>
  }
</hn-drawer>`,
  }),
  play: async () => {
    const panel = await drawer()
    await expect(panel.getBoundingClientRect().top).toBeGreaterThan(0)
    const content = panel.querySelector('.hn-dialog-content')
    await waitFor(() => expect(content).toHaveAttribute('tabindex', '0'))
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><hn-drawer heading="ساعات العمل" [open]="true" [texts]="{ close: 'إغلاق' }"><p>كل يوم.</p></hn-drawer></div>`,
  }),
  play: async () => {
    await expect(await drawer()).toHaveAttribute('dir', 'rtl')
  },
}
