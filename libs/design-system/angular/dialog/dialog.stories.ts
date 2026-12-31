import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnField, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { HnDialog, HnDialogActions } from './dialog'

const meta: Meta<HnDialog> = {
  title: 'Components/Dialog',
  component: HnDialog,
  subcomponents: { HnDialogActions },
  // dialog.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnButton, HnDialog, HnDialogActions, HnField, HnInput, HnLabel],
    }),
  ],
  parameters: {
    controls: { disable: true },
    // Open dialogs would cover the documentation page.
    docs: { story: { inline: false, height: '480px' } },
  },
}

export default meta

type Story = StoryObj<HnDialog>

const isOpen = () => screen.findByRole('dialog')

/** Focus moves to the heading, stays in the dialog, and goes back to the button. */
export const Default: Story = {
  render: () => ({
    props: { open: false },
    template: `<button hnButton type="button" (click)="open = true">Renew loans</button>
<hn-dialog heading="Renew your loans?" aria-describedby="renew-about" [(open)]="open">
  <p id="renew-about">You can keep the books for four more weeks.</p>
  <div hnDialogActions>
    <button hnButton type="button" (click)="open = false">Renew</button>
    <button hnButton type="button" variant="secondary" (click)="open = false">Cancel</button>
  </div>
</hn-dialog>`,
  }),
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
  render: () => ({
    props: { open: true },
    template: `<button hnButton type="button" (click)="open = true">Renew loans</button>
<hn-dialog heading="Renew your loans?" aria-describedby="open-about" [(open)]="open">
  <p id="open-about">You can keep the books for four more weeks.</p>
  <div hnDialogActions>
    <button hnButton type="button" (click)="open = false">Renew</button>
    <button hnButton type="button" variant="secondary" (click)="open = false">Cancel</button>
  </div>
</hn-dialog>`,
  }),
  play: async () => {
    await expect(await isOpen()).toBeVisible()
  },
}

/** For something that people cannot undo. The button says what happens. */
export const Danger: Story = {
  render: () => ({
    props: { open: true },
    template: `<button hnButton type="button" (click)="open = true">Delete</button>
<hn-dialog variant="danger" heading="Delete the application?" aria-describedby="delete-about" [(open)]="open">
  <p id="delete-about">You cannot get it back.</p>
  <div hnDialogActions>
    <button hnButton type="button" variant="danger" (click)="open = false">Delete</button>
    <button hnButton type="button" variant="secondary" (click)="open = false">Keep it</button>
  </div>
</hn-dialog>`,
  }),
  play: async () => {
    await expect((await isOpen()).querySelector('.hn-dialog')).toHaveStyle({
      borderTopColor: 'rgb(176, 16, 56)',
    })
  },
}

/** People have to choose. `Escape` does not close it, and there is no button in the corner. */
export const NotDismissible: Story = {
  render: () => ({
    props: { open: true },
    template: `<button hnButton type="button" (click)="open = true">Log out</button>
<hn-dialog [dismissible]="false" heading="Do you want to continue?" aria-describedby="time-about" [(open)]="open">
  <p id="time-about">We log you out in two minutes.</p>
  <div hnDialogActions>
    <button hnButton type="button" (click)="open = false">Continue</button>
    <button hnButton type="button" variant="secondary" (click)="open = false">Log out</button>
  </div>
</hn-dialog>`,
  }),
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
  render: () => ({
    props: { open: true },
    template: `<button hnButton type="button" (click)="open = true">Rename</button>
<hn-dialog heading="Rename the list" [(open)]="open">
  <form id="rename" (submit)="$event.preventDefault(); open = false">
    <hn-field>
      <label hnLabel>Name</label>
      <input hnInput />
    </hn-field>
  </form>
  <div hnDialogActions>
    <button hnButton type="submit" form="rename">Rename</button>
  </div>
</hn-dialog>`,
  }),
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
  render: () => ({
    template: `<hn-dialog heading="Renew your loans?" [open]="true"><p>You can keep the books for four more weeks.</p></hn-dialog>`,
  }),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  parameters: { pseudo: { rootSelector: 'body' } },
  render: () => ({
    template: `<hn-dialog heading="Renew your loans?" [open]="true"><p>You can keep the books for four more weeks.</p></hn-dialog>`,
  }),
}

/** The content scrolls, also with the keyboard. The heading and the buttons stay. */
export const LongTexts: Story = {
  render: () => ({
    props: { open: true, paragraphs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    template: `<button hnButton type="button" (click)="open = true">Terms</button>
<hn-dialog heading="Terms of the Donaudampfschifffahrtsgesellschaftskapitän library" [(open)]="open">
  @for (paragraph of paragraphs; track paragraph) {
    <p>{{ paragraph }}. You are responsible for everything that you borrow with your card. Tell the library at once when you lose the card.</p>
  }
  <div hnDialogActions>
    <button hnButton type="button" (click)="open = false">Accept</button>
  </div>
</hn-dialog>`,
  }),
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
  render: () => ({
    props: { open: true },
    template: `<div dir="rtl" lang="ar">
<button hnButton type="button" (click)="open = true">تجديد</button>
<hn-dialog heading="هل تريد تجديد القروض؟" [texts]="{ close: 'إغلاق' }" [(open)]="open">
  <p>يمكنك الاحتفاظ بالكتب أربعة أسابيع أخرى.</p>
  <div hnDialogActions>
    <button hnButton type="button" (click)="open = false">تجديد</button>
    <button hnButton type="button" variant="secondary" (click)="open = false">إلغاء</button>
  </div>
</hn-dialog>
</div>`,
  }),
  play: async () => {
    await expect((await isOpen()).querySelector('.hn-dialog')).toHaveAttribute(
      'dir',
      'rtl',
    )
  },
}
