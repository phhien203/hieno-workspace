import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideCopy, lucideTrash2 } from '@ng-icons/lucide'
import { HnButton } from '@hieno/angular/button'
import { HnKbd } from '@hieno/angular/kbd'
import {
  HnMenu,
  HnMenuFor,
  HnMenuGroup,
  HnMenuItem,
  HnMenuItemCheckbox,
  HnMenuItemRadio,
  HnMenuRadioGroup,
} from './menu'

const meta: Meta<HnMenu> = {
  title: 'Components/Dropdown Menu',
  component: HnMenu,
  subcomponents: {
    HnMenuFor,
    HnMenuItem,
    HnMenuItemCheckbox,
    HnMenuGroup,
    HnMenuRadioGroup,
    HnMenuItemRadio,
  },
  // dropdown-menu.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnButton,
        HnKbd,
        HnMenu,
        HnMenuFor,
        HnMenuGroup,
        HnMenuItem,
        HnMenuItemCheckbox,
        HnMenuItemRadio,
        HnMenuRadioGroup,
        NgIcon,
      ],
      providers: [provideIcons({ lucideCopy, lucideTrash2 })],
    }),
  ],
  parameters: {
    controls: { disable: true },
    docs: { story: { inline: false, height: '360px' } },
  },
}

export default meta

type Story = StoryObj<HnMenu>

/** The arrow keys move, a letter finds an item, and `Escape` closes the menu. */
export const Default: Story = {
  render: () => ({
    props: { rename: fn() },
    template: `<button hnButton type="button" variant="secondary" [hnMenuFor]="actions">Actions</button>
<ng-template #actions>
  <div hnMenu>
    <button hnMenuItem type="button" (click)="rename()">Rename</button>
    <button hnMenuItem type="button" disabled>Move</button>
    <button hnMenuItem type="button">Copy</button>
    <hr />
    <button hnMenuItem type="button">Delete</button>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    const menu = await screen.findByRole('menu', { name: 'Actions' })
    const item = (name: string) => within(menu).getByRole('menuitem', { name })
    await expect(item('Rename')).toHaveFocus()
    await expect(item('Rename')).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{ArrowDown}')
    await expect(item('Move')).toHaveFocus()
    await expect(item('Move')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{End}')
    await expect(item('Delete')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(item('Rename')).toHaveFocus()
    await userEvent.keyboard('c')
    await waitFor(() => expect(item('Copy')).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(button).toHaveFocus()

    await userEvent.keyboard('{ArrowUp}')
    await screen.findByRole('menu')
    await expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(button).toHaveFocus()
    button.blur()
  },
}

/** Icons, a shortcut, a link and a submenu. */
export const Items: Story = {
  render: () => ({
    template: `<div style="block-size: 18rem"><button hnButton type="button" variant="secondary" [hnMenuFor]="actions">Actions</button></div>
<ng-template #actions>
  <div hnMenu>
    <button hnMenuItem type="button"><ng-icon hnIconStart name="lucideCopy" />Copy <kbd hnKbd>C</kbd></button>
    <button hnMenuItem type="button"><ng-icon hnIconStart name="lucideTrash2" />Delete</button>
    <a hnMenuItem href="#history">History</a>
    <button hnMenuItem type="button" [hnMenuFor]="share">Share</button>
  </div>
</ng-template>
<ng-template #share>
  <div hnMenu>
    <button hnMenuItem type="button">Email</button>
    <button hnMenuItem type="button">Copy the link</button>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('button')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const share = await screen.findByRole('menuitem', { name: 'Share' })
    await userEvent.keyboard('{ArrowUp}')
    await expect(share).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus()
    await expect(share).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{ArrowLeft}')
    await expect(share).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(
      await screen.findByRole('menu', { name: 'Share' }),
    ).toBeVisible()
  },
}

/** Items that are on or off, and items of which one is chosen. */
export const Choices: Story = {
  render: () => ({
    props: { covers: true, summaries: false, order: 'name' },
    template: `<div style="block-size: 24rem"><button hnButton type="button" variant="secondary" [hnMenuFor]="view">View</button></div>
<ng-template #view>
  <div hnMenu>
    <div hnMenuGroup label="Show">
      <button hnMenuItemCheckbox type="button" [(checked)]="covers">Covers</button>
      <button hnMenuItemCheckbox type="button" [(checked)]="summaries">Summaries</button>
    </div>
    <div hnMenuRadioGroup label="Sort by" [(value)]="order">
      <button hnMenuItemRadio="name" type="button">Name</button>
      <button hnMenuItemRadio="date" type="button">Date</button>
    </div>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.click(button)
    await userEvent.click(
      await screen.findByRole('menuitemradio', { name: 'Date' }),
    )
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await userEvent.click(button)
    await expect(
      await screen.findByRole('menuitemradio', { name: 'Date' }),
    ).toBeChecked()
    await expect(
      screen.getByRole('menuitemcheckbox', { name: 'Covers' }),
    ).toBeChecked()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  parameters: { pseudo: { rootSelector: 'body' } },
  render: () => ({
    template: `<div style="block-size: 12rem"><button hnButton type="button" variant="secondary" [hnMenuFor]="actions">Actions</button></div>
<ng-template #actions>
  <div hnMenu>
    <button hnMenuItem type="button">Rename</button>
    <button hnMenuItem type="button" disabled>Move</button>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await expect(await screen.findByRole('menu')).toBeVisible()
  },
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="block-size: 12rem"><button hnButton type="button" variant="secondary" [hnMenuFor]="actions">Actions</button></div>
<ng-template #actions>
  <div hnMenu>
    <button hnMenuItem type="button">Send to the Donaudampfschifffahrtsgesellschaftskapitän</button>
    <button hnMenuItem type="button">Tell me when somebody returns this book to the library</button>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    const menu = await screen.findByRole('menu')
    await expect(menu.scrollWidth).toBe(menu.clientWidth)
  },
}

/** The left arrow opens a submenu. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="block-size: 12rem"><button hnButton type="button" variant="secondary" [hnMenuFor]="actions">إجراءات</button></div>
<ng-template #actions>
  <div hnMenu>
    <button hnMenuItem type="button" [hnMenuFor]="share">مشاركة</button>
    <button hnMenuItem type="button">حذف</button>
  </div>
</ng-template>
<ng-template #share>
  <div hnMenu><button hnMenuItem type="button">بريد</button></div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('button')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const share = await screen.findByRole('menuitem', { name: 'مشاركة' })
    await userEvent.keyboard('{ArrowLeft}')
    const email = await screen.findByRole('menuitem', { name: 'بريد' })
    await expect(email).toHaveFocus()
    await expect(email.getBoundingClientRect().right).toBeLessThanOrEqual(
      share.getBoundingClientRect().left + 4,
    )
  },
}
