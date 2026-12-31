import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnMenuContent, HnMenuItem } from '@hieno/react/dropdown-menu'
import {
  HnMenubar,
  HnMenubarMenu,
  HnMenubarTrigger,
} from '@hieno/react/menubar'

const meta: Meta<typeof HnMenubar> = {
  title: 'Components/Menubar',
  component: HnMenubar,
  subcomponents: { HnMenubarMenu, HnMenubarTrigger, HnMenuContent, HnMenuItem },
  // menubar.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    // Base UI puts invisible stops for `Tab` around an open menu, which pass focus on at once.
    a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } },
    docs: { story: { inline: false, height: '280px' } },
  },
}

export default meta

type Story = StoryObj<typeof HnMenubar>

/** One stop for `Tab`. The arrow keys move between the menus. */
export const Default: Story = {
  render: () => (
    <HnMenubar aria-label="Editor">
      <HnMenubarMenu>
        <HnMenubarTrigger>File</HnMenubarTrigger>
        <HnMenuContent>
          <HnMenuItem>New</HnMenuItem>
          <HnMenuItem>Print</HnMenuItem>
        </HnMenuContent>
      </HnMenubarMenu>
      <HnMenubarMenu>
        <HnMenubarTrigger>Edit</HnMenubarTrigger>
        <HnMenuContent>
          <HnMenuItem>Undo</HnMenuItem>
        </HnMenuContent>
      </HnMenubarMenu>
      <HnMenubarMenu>
        <HnMenubarTrigger disabled>Table</HnMenubarTrigger>
        <HnMenuContent>
          <HnMenuItem>Undo</HnMenuItem>
        </HnMenuContent>
      </HnMenubarMenu>
    </HnMenubar>
  ),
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
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'New' })).toHaveFocus(),
    )

    await userEvent.keyboard('{ArrowRight}')
    await expect(
      await screen.findByRole('menu', { name: 'Edit' }),
    ).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(item('Edit')).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(item('Table')).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await expect(screen.queryByRole('menu')).toBeNull()

    await userEvent.keyboard('{ArrowLeft}')
    await waitFor(() => expect(item('Edit')).toHaveFocus())
    for (const [key, name] of [
      [' ', 'New'],
      ['{ArrowUp}', 'Print'],
    ] as const) {
      item('File').focus()
      await userEvent.keyboard(key)
      await waitFor(async () =>
        expect(await screen.findByRole('menuitem', { name })).toHaveFocus(),
      )
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    }
    item('File').blur()
  },
}

export const Open: Story = {
  render: () => (
    <div style={{ blockSize: '12rem' }}>
      <HnMenubar aria-label="Editor">
        <HnMenubarMenu>
          <HnMenubarTrigger>File</HnMenubarTrigger>
          <HnMenuContent>
            <HnMenuItem>New</HnMenuItem>
            <HnMenuItem>Print</HnMenuItem>
          </HnMenuContent>
        </HnMenubarMenu>
        <HnMenubarMenu>
          <HnMenubarTrigger>Edit</HnMenubarTrigger>
          <HnMenuContent>
            <HnMenuItem>New</HnMenuItem>
            <HnMenuItem>Print</HnMenuItem>
          </HnMenuContent>
        </HnMenubarMenu>
      </HnMenubar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('menuitem', { name: 'File' }),
    )
    await expect(await screen.findByRole('menu')).toBeVisible()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnMenubar aria-label="Editor">
      <HnMenubarMenu>
        <HnMenubarTrigger>File</HnMenubarTrigger>
      </HnMenubarMenu>
      <HnMenubarMenu>
        <HnMenubarTrigger disabled>Edit</HnMenubarTrigger>
      </HnMenubarMenu>
    </HnMenubar>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnMenubar aria-label="Editor">
      <HnMenubarMenu>
        <HnMenubarTrigger>File</HnMenubarTrigger>
      </HnMenubarMenu>
      <HnMenubarMenu>
        <HnMenubarTrigger>Edit</HnMenubarTrigger>
      </HnMenubarMenu>
    </HnMenubar>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnMenubar aria-label="المحرر">
        <HnMenubarMenu>
          <HnMenubarTrigger>ملف</HnMenubarTrigger>
          <HnMenuContent>
            <HnMenuItem>جديد</HnMenuItem>
          </HnMenuContent>
        </HnMenubarMenu>
        <HnMenubarMenu>
          <HnMenubarTrigger>تحرير</HnMenubarTrigger>
          <HnMenuContent>
            <HnMenuItem>جديد</HnMenuItem>
          </HnMenuContent>
        </HnMenubarMenu>
      </HnMenubar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [file, edit] = within(canvasElement).getAllByRole('menuitem')
    await userEvent.tab()
    await waitFor(() => expect(file).toHaveFocus())
    await userEvent.keyboard('{ArrowLeft}')
    await waitFor(() => expect(edit).toHaveFocus())
    edit?.blur()
  },
}
