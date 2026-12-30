import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnCheckbox } from '@hieno/angular/checkbox'
import { HnDialogActions } from '@hieno/angular/dialog'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnSheet } from './sheet'

const meta: Meta<HnSheet> = {
  title: 'Components/Sheet',
  component: HnSheet,
  subcomponents: { HnDialogActions },
  // sheet.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnButton,
        HnCheckbox,
        HnDialogActions,
        HnField,
        HnLabel,
        HnSheet,
      ],
    }),
  ],
  parameters: {
    controls: { disable: true },
    // Open sheets would cover the documentation page.
    docs: { story: { inline: false, height: '480px' } },
  },
}

export default meta

type Story = StoryObj<HnSheet>

const sheet = async () =>
  (await screen.findByRole('dialog')).querySelector<HTMLElement>(
    '.hn-sheet',
  ) as HTMLElement

/** Focus moves to the heading, stays in the sheet, and goes back to the button. */
export const Default: Story = {
  render: () => ({
    props: { open: false },
    template: `<button hnButton type="button" variant="secondary" (click)="open = true">Filters</button>
<hn-sheet heading="Filters" [(open)]="open">
  <hn-field><input type="checkbox" hnCheckbox /><label hnLabel>Open now</label></hn-field>
  <div hnDialogActions><button hnButton type="button" (click)="open = false">Show the libraries</button></div>
</hn-sheet>`,
  }),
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
  render: () => ({
    props: { open: true },
    template: `<hn-sheet heading="Filters" [(open)]="open">
  <hn-field><input type="checkbox" hnCheckbox /><label hnLabel>Open now</label></hn-field>
  <div hnDialogActions><button hnButton type="button" (click)="open = false">Show the libraries</button></div>
</hn-sheet>`,
  }),
  play: async () => {
    const box = (await sheet()).getBoundingClientRect()
    await expect(box.right).toBe(innerWidth)
    await expect(box.top).toBe(0)
    await expect(box.height).toBe(innerHeight)
  },
}

/** At the start, such as for a navigation. */
export const Start: Story = {
  render: () => ({
    template: `<hn-sheet heading="Libraries" side="start" [open]="true"><p>Oulu</p><p>Turku</p></hn-sheet>`,
  }),
  play: async () => {
    await expect((await sheet()).getBoundingClientRect().left).toBe(0)
  },
}

/** The content scrolls. The heading and the buttons stay. */
export const LongTexts: Story = {
  render: () => ({
    props: { paragraphs: Array.from({ length: 20 }, (_, index) => index + 1) },
    template: `<hn-sheet heading="Terms of the Donaudampfschifffahrtsgesellschaftskapitän library" [open]="true">
  @for (paragraph of paragraphs; track paragraph) {
    <p>{{ paragraph }}. You are responsible for everything that you borrow with your card.</p>
  }
  <div hnDialogActions><button hnButton type="button">Accept</button></div>
</hn-sheet>`,
  }),
  play: async () => {
    const content = (await sheet()).querySelector('.hn-dialog-content')
    await waitFor(() => expect(content).toHaveAttribute('tabindex', '0'))
  },
}

/** The end is on the left. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><hn-sheet heading="التصفية" [open]="true" [texts]="{ close: 'إغلاق' }"><p>مفتوح الآن</p></hn-sheet></div>`,
  }),
  play: async () => {
    await expect((await sheet()).getBoundingClientRect().left).toBe(0)
  },
}
