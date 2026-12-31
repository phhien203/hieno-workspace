import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnMenu, HnMenuFor, HnMenuItem } from '@hieno/angular/dropdown-menu'
import { HnMenubar, HnMenubarItem } from './menubar'

const meta: Meta<HnMenubar> = {
  title: 'Components/Menubar',
  component: HnMenubar,
  subcomponents: { HnMenubarItem, HnMenuFor, HnMenu, HnMenuItem },
  // menubar.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnMenu, HnMenubar, HnMenubarItem, HnMenuFor, HnMenuItem],
    }),
  ],
  parameters: {
    controls: { disable: true },
    docs: { story: { inline: false, height: '280px' } },
  },
}

export default meta

type Story = StoryObj<HnMenubar>

/** One stop for `Tab`. The arrow keys move between the menus. */
export const Default: Story = {
  render: () => ({
    template: `<div hnMenubar aria-label="Editor">
  <button hnMenubarItem type="button" [hnMenuFor]="file">File</button>
  <button hnMenubarItem type="button" [hnMenuFor]="edit">Edit</button>
  <button hnMenubarItem type="button" disabled [hnMenuFor]="edit">Table</button>
</div>
<ng-template #file>
  <div hnMenu>
    <button hnMenuItem type="button">New</button>
    <button hnMenuItem type="button">Print</button>
  </div>
</ng-template>
<ng-template #edit>
  <div hnMenu>
    <button hnMenuItem type="button">Undo</button>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('menubar', { name: 'Editor' })
    const item = (name: string) => within(bar).getByRole('menuitem', { name })
    await userEvent.tab()
    await waitFor(() => expect(item('File')).toHaveFocus())
    await expect(item('File')).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{ArrowDown}')
    await expect(
      await screen.findByRole('menu', { name: 'File' }),
    ).toBeVisible()
    await expect(screen.getByRole('menuitem', { name: 'New' })).toHaveFocus()

    await userEvent.keyboard('{ArrowRight}')
    await expect(
      await screen.findByRole('menu', { name: 'Edit' }),
    ).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(item('Edit')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(item('Table')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(screen.queryByRole('menu')).toBeNull()

    await userEvent.keyboard('{ArrowLeft}')
    await expect(item('Edit')).toHaveFocus()
    for (const [key, name] of [
      [' ', 'New'],
      ['{ArrowUp}', 'Print'],
    ] as const) {
      item('File').focus()
      await userEvent.keyboard(key)
      await expect(await screen.findByRole('menuitem', { name })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    }
    item('File').blur()
  },
}

export const Open: Story = {
  render: () => ({
    template: `<div style="block-size: 12rem">
  <div hnMenubar aria-label="Editor">
    <button hnMenubarItem type="button" [hnMenuFor]="file">File</button>
    <button hnMenubarItem type="button" [hnMenuFor]="file">Edit</button>
  </div>
</div>
<ng-template #file>
  <div hnMenu>
    <button hnMenuItem type="button">New</button>
    <button hnMenuItem type="button">Print</button>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('menuitem', { name: 'File' }),
    )
    await expect(await screen.findByRole('menu')).toBeVisible()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => ({
    template: `<div hnMenubar aria-label="Editor">
  <button hnMenubarItem type="button">File</button>
  <button hnMenubarItem type="button" disabled>Edit</button>
</div>`,
  }),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div hnMenubar aria-label="Editor">
  <button hnMenubarItem type="button">File</button>
  <button hnMenubarItem type="button">Edit</button>
</div>`,
  }),
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><div hnMenubar aria-label="المحرر">
  <button hnMenubarItem type="button" [hnMenuFor]="file">ملف</button>
  <button hnMenubarItem type="button" [hnMenuFor]="file">تحرير</button>
</div></div>
<ng-template #file><div hnMenu><button hnMenuItem type="button">جديد</button></div></ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    const [file, edit] = within(canvasElement).getAllByRole('menuitem')
    await userEvent.tab()
    await waitFor(() => expect(file).toHaveFocus())
    await userEvent.keyboard('{ArrowLeft}')
    await expect(edit).toHaveFocus()
    edit?.blur()
  },
}
