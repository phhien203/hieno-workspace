import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import {
  expect,
  fireEvent,
  screen,
  userEvent,
  waitFor,
  within,
} from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnMenu, HnMenuFor, HnMenuItem } from '@hieno/angular/dropdown-menu'
import { HnContextMenuFor } from './context-menu'

const meta: Meta<HnContextMenuFor> = {
  title: 'Components/Context Menu',
  component: HnContextMenuFor,
  subcomponents: { HnMenu, HnMenuItem },
  // context-menu.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnButton, HnContextMenuFor, HnMenu, HnMenuFor, HnMenuItem],
    }),
  ],
  parameters: {
    controls: { disable: true },
    docs: { story: { inline: false, height: '280px' } },
  },
}

export default meta

type Story = StoryObj<HnContextMenuFor>

/** The button offers the same actions to everybody. */
export const Default: Story = {
  render: () => ({
    template: `<div style="border: 1px solid var(--hn-color-divider); font-family: var(--hn-body-font-family); padding: 1rem" [hnContextMenuFor]="actions">
  <p>Application.pdf</p>
  <button hnButton type="button" variant="secondary" size="small" aria-label="Actions for Application.pdf" [hnMenuFor]="actions">Actions</button>
</div>
<ng-template #actions>
  <div hnMenu aria-label="Application.pdf">
    <button hnMenuItem type="button">Rename</button>
    <button hnMenuItem type="button">Delete</button>
  </div>
</ng-template>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    // The browser sends this event after Shift and F10 too.
    await fireEvent.contextMenu(button, { clientX: 100, clientY: 60 })
    const menu = await screen.findByRole('menu', { name: 'Application.pdf' })
    await expect(within(menu).getAllByRole('menuitem')[0]).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(button).toHaveFocus()
    button.blur()
  },
}

export const Open: Story = {
  render: () => ({
    template: `<div data-testid="file" style="block-size: 12rem; border: 1px solid var(--hn-color-divider); font-family: var(--hn-body-font-family); padding: 1rem" [hnContextMenuFor]="actions">Application.pdf</div>
<ng-template #actions>
  <div hnMenu aria-label="Application.pdf">
    <button hnMenuItem type="button">Rename</button>
    <button hnMenuItem type="button">Delete</button>
  </div>
</ng-template>`,
  }),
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
