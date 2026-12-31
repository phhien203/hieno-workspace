import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  expect,
  fireEvent,
  screen,
  userEvent,
  waitFor,
  within,
} from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import {
  HnDropdownMenu,
  HnDropdownMenuTrigger,
  HnMenuContent,
  HnMenuItem,
} from '@hieno/react/dropdown-menu'
import { HnContextMenu, HnContextMenuTrigger } from '@hieno/react/context-menu'

const meta: Meta<typeof HnContextMenu> = {
  title: 'Components/Context Menu',
  component: HnContextMenu,
  subcomponents: { HnContextMenuTrigger, HnMenuContent, HnMenuItem },
  // context-menu.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    // Base UI puts invisible stops for `Tab` around an open menu, which pass focus on at once.
    a11y: { context: { exclude: ['[data-base-ui-focus-guard]'] } },
    docs: { story: { inline: false, height: '280px' } },
  },
}

export default meta

type Story = StoryObj<typeof HnContextMenu>

const actions = (
  <HnMenuContent aria-label="Application.pdf">
    <HnMenuItem>Rename</HnMenuItem>
    <HnMenuItem>Delete</HnMenuItem>
  </HnMenuContent>
)

/** The button offers the same actions to everybody. */
export const Default: Story = {
  render: () => (
    <HnContextMenu>
      <HnContextMenuTrigger
        style={{
          border: '1px solid var(--hn-color-divider)',
          fontFamily: 'var(--hn-body-font-family)',
          padding: '1rem',
        }}
      >
        <p>Application.pdf</p>
        <HnDropdownMenu>
          <HnDropdownMenuTrigger
            aria-label="Actions for Application.pdf"
            render={<HnButton type="button" variant="secondary" size="small" />}
          >
            Actions
          </HnDropdownMenuTrigger>
          {actions}
        </HnDropdownMenu>
      </HnContextMenuTrigger>
      {actions}
    </HnContextMenu>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await waitFor(() => expect(button).toHaveFocus())
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    // The browser sends this event after Shift and F10 too.
    await fireEvent.contextMenu(button, { clientX: 100, clientY: 60 })
    const menu = await screen.findByRole('menu', { name: 'Application.pdf' })
    await waitFor(() =>
      expect(within(menu).getAllByRole('menuitem')[0]).toHaveFocus(),
    )
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await waitFor(() => expect(button).toHaveFocus())
    button.blur()
  },
}

export const Open: Story = {
  render: () => (
    <HnContextMenu>
      <HnContextMenuTrigger
        data-testid="file"
        style={{
          blockSize: '12rem',
          border: '1px solid var(--hn-color-divider)',
          fontFamily: 'var(--hn-body-font-family)',
          padding: '1rem',
        }}
      >
        Application.pdf
      </HnContextMenuTrigger>
      {actions}
    </HnContextMenu>
  ),
  play: async ({ canvasElement }) => {
    await fireEvent.contextMenu(within(canvasElement).getByTestId('file'), {
      clientX: 100,
      clientY: 60,
    })
    const menu = await screen.findByRole('menu')
    await waitFor(() => {
      const { left, top } = menu.getBoundingClientRect()
      expect(Math.abs(left - 100)).toBeLessThan(5)
      expect(Math.abs(top - 60)).toBeLessThan(5)
    })
  },
}
