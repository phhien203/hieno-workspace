import type { Meta, StoryObj } from '@storybook/react-vite'
import { Copy, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnKbd } from '@hieno/react/kbd'
import {
  HnDropdownMenu,
  HnDropdownMenuTrigger,
} from '@hieno/react/dropdown-menu'
import {
  HnMenuContent,
  HnMenuItem,
  HnMenuItemCheckbox,
  HnMenuGroup,
  HnMenuGroupLabel,
  HnMenuRadioGroup,
  HnMenuItemRadio,
  HnMenuSeparator,
  HnMenuSub,
  HnMenuSubTrigger,
} from '@hieno/react/dropdown-menu'

const meta: Meta<typeof HnDropdownMenu> = {
  title: 'Components/Dropdown Menu',
  component: HnDropdownMenu,
  subcomponents: {
    HnDropdownMenuTrigger,
    HnMenuContent,
    HnMenuItem,
    HnMenuItemCheckbox,
    HnMenuGroup,
    HnMenuGroupLabel,
    HnMenuRadioGroup,
    HnMenuItemRadio,
    HnMenuSeparator,
    HnMenuSub,
    HnMenuSubTrigger,
  },
  // dropdown-menu.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    // Base UI puts invisible stops for `Tab` around an open menu, which pass focus on at once.
    a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } },
    docs: { story: { inline: false, height: '360px' } },
  },
}

export default meta

type Story = StoryObj<typeof HnDropdownMenu>

/** The arrow keys move, a letter finds an item, and `Escape` closes the menu. */
export const Default: Story = {
  render: () => (
    <HnDropdownMenu>
      <HnDropdownMenuTrigger
        render={<HnButton type="button" variant="secondary" />}
      >
        Actions
      </HnDropdownMenuTrigger>
      <HnMenuContent>
        <HnMenuItem onClick={fn()}>Rename</HnMenuItem>
        <HnMenuItem disabled>Move</HnMenuItem>
        <HnMenuItem>Copy</HnMenuItem>
        <HnMenuSeparator />
        <HnMenuItem>Delete</HnMenuItem>
      </HnMenuContent>
    </HnDropdownMenu>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await waitFor(() => expect(button).toHaveFocus())
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    const menu = await screen.findByRole('menu', { name: 'Actions' })
    const item = (name: string) => within(menu).getByRole('menuitem', { name })
    await waitFor(() => expect(item('Rename')).toHaveFocus())
    await expect(item('Rename')).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(item('Move')).toHaveFocus())
    await expect(item('Move')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{End}')
    await waitFor(() => expect(item('Delete')).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(item('Rename')).toHaveFocus())
    await userEvent.keyboard('c')
    await waitFor(() => expect(item('Copy')).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(button).toHaveFocus())

    await userEvent.keyboard('{ArrowUp}')
    await screen.findByRole('menu')
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus(),
    )
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(button).toHaveFocus())
    button.blur()
  },
}

/** Icons, a shortcut, a link and a submenu. */
export const Items: Story = {
  render: () => (
    <div style={{ blockSize: '18rem' }}>
      <HnDropdownMenu>
        <HnDropdownMenuTrigger
          render={<HnButton type="button" variant="secondary" />}
        >
          Actions
        </HnDropdownMenuTrigger>
        <HnMenuContent>
          <HnMenuItem iconStart={<Copy />}>
            Copy <HnKbd>C</HnKbd>
          </HnMenuItem>
          <HnMenuItem iconStart={<Trash2 />}>Delete</HnMenuItem>
          <HnMenuItem render={<a href="#history" />}>History</HnMenuItem>
          <HnMenuSub>
            <HnMenuSubTrigger>Share</HnMenuSubTrigger>
            <HnMenuContent>
              <HnMenuItem>Email</HnMenuItem>
              <HnMenuItem>Copy the link</HnMenuItem>
            </HnMenuContent>
          </HnMenuSub>
        </HnMenuContent>
      </HnDropdownMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await waitFor(() =>
      expect(within(canvasElement).getByRole('button')).toHaveFocus(),
    )
    await userEvent.keyboard('{Enter}')
    const share = await screen.findByRole('menuitem', { name: 'Share' })
    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(share).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus(),
    )
    await expect(share).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{ArrowLeft}')
    await waitFor(() => expect(share).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}')
    await expect(
      await screen.findByRole('menu', { name: 'Share' }),
    ).toBeVisible()
  },
}

/** Items that are on or off, and items of which one is chosen. */
export const Choices: Story = {
  render: function Choices() {
    const [covers, setCovers] = useState(true)
    const [summaries, setSummaries] = useState(false)
    const [order, setOrder] = useState('name')
    return (
      <div style={{ blockSize: '24rem' }}>
        <HnDropdownMenu>
          <HnDropdownMenuTrigger
            render={<HnButton type="button" variant="secondary" />}
          >
            View
          </HnDropdownMenuTrigger>
          <HnMenuContent>
            <HnMenuGroup>
              <HnMenuGroupLabel>Show</HnMenuGroupLabel>
              <HnMenuItemCheckbox checked={covers} onCheckedChange={setCovers}>
                Covers
              </HnMenuItemCheckbox>
              <HnMenuItemCheckbox
                checked={summaries}
                onCheckedChange={setSummaries}
              >
                Summaries
              </HnMenuItemCheckbox>
            </HnMenuGroup>
            <HnMenuRadioGroup value={order} onValueChange={setOrder}>
              <HnMenuGroupLabel>Sort by</HnMenuGroupLabel>
              <HnMenuItemRadio value="name">Name</HnMenuItemRadio>
              <HnMenuItemRadio value="date">Date</HnMenuItemRadio>
            </HnMenuRadioGroup>
          </HnMenuContent>
        </HnDropdownMenu>
      </div>
    )
  },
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
  render: () => (
    <div style={{ blockSize: '12rem' }}>
      <HnDropdownMenu>
        <HnDropdownMenuTrigger
          render={<HnButton type="button" variant="secondary" />}
        >
          Actions
        </HnDropdownMenuTrigger>
        <HnMenuContent>
          <HnMenuItem>Rename</HnMenuItem>
          <HnMenuItem disabled>Move</HnMenuItem>
        </HnMenuContent>
      </HnDropdownMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await expect(await screen.findByRole('menu')).toBeVisible()
  },
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ blockSize: '12rem' }}>
      <HnDropdownMenu>
        <HnDropdownMenuTrigger
          render={<HnButton type="button" variant="secondary" />}
        >
          Actions
        </HnDropdownMenuTrigger>
        <HnMenuContent>
          <HnMenuItem>
            Send to the Donaudampfschifffahrtsgesellschaftskapitän
          </HnMenuItem>
          <HnMenuItem>
            Tell me when somebody returns this book to the library
          </HnMenuItem>
        </HnMenuContent>
      </HnDropdownMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    const menu = await screen.findByRole('menu')
    await expect(menu.scrollWidth).toBe(menu.clientWidth)
  },
}

/** The left arrow opens a submenu. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ blockSize: '12rem' }}>
      <HnDropdownMenu>
        <HnDropdownMenuTrigger
          render={<HnButton type="button" variant="secondary" />}
        >
          إجراءات
        </HnDropdownMenuTrigger>
        <HnMenuContent>
          <HnMenuSub>
            <HnMenuSubTrigger>مشاركة</HnMenuSubTrigger>
            <HnMenuContent>
              <HnMenuItem>بريد</HnMenuItem>
            </HnMenuContent>
          </HnMenuSub>
          <HnMenuItem>حذف</HnMenuItem>
        </HnMenuContent>
      </HnDropdownMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await waitFor(() =>
      expect(within(canvasElement).getByRole('button')).toHaveFocus(),
    )
    await userEvent.keyboard('{Enter}')
    const share = await screen.findByRole('menuitem', { name: 'مشاركة' })
    await userEvent.keyboard('{ArrowLeft}')
    const email = await screen.findByRole('menuitem', { name: 'بريد' })
    await waitFor(() => expect(email).toHaveFocus())
    await expect(email.getBoundingClientRect().right).toBeLessThanOrEqual(
      share.getBoundingClientRect().left + 4,
    )
  },
}
