import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnDialog } from '@hieno/angular/dialog'
import { HnKbd } from '@hieno/angular/kbd'
import { HnCommand, HnCommandGroup, HnCommandItem } from './command'

const meta: Meta<HnCommand> = {
  title: 'Components/Command',
  component: HnCommand,
  subcomponents: { HnCommandGroup, HnCommandItem },
  // command.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnButton,
        HnCommand,
        HnCommandGroup,
        HnCommandItem,
        HnDialog,
        HnKbd,
      ],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnCommand>

/** Focus stays in the search box. The arrow keys move in the list. */
export const Default: Story = {
  render: () => ({
    props: { chosen: '' },
    template: `<hn-command label="Commands" placeholder="Search for a command">
  <hn-command-group label="Loans">
    <hn-command-item (chosen)="chosen = 'Renew'">Renew loans <kbd hnKbd>R</kbd></hn-command-item>
    <hn-command-item disabled>Return a book</hn-command-item>
  </hn-command-group>
  <hn-command-group label="Account">
    <hn-command-item keywords="profile" (chosen)="chosen = 'Settings'">Settings</hn-command-item>
    <hn-command-item (chosen)="chosen = 'Log out'">Log out</hn-command-item>
  </hn-command-group>
</hn-command>
<p role="status" style="font-family: var(--hn-body-font-family)">{{ chosen }}</p>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox', { name: 'Commands' })
    const active = () =>
      document.getElementById(input.getAttribute('aria-activedescendant') ?? '')
        ?.textContent
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await expect(active()).toContain('Renew loans')
    await userEvent.keyboard('{ArrowDown}')
    await expect(active()).toContain('Settings')
    await userEvent.keyboard('{ArrowUp}')
    await expect(active()).toContain('Renew loans')

    await userEvent.keyboard('log')
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1))
    await expect(canvas.getByText('1 result')).toBeVisible()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(4))
    await expect(canvas.getAllByRole('status')[1]).toHaveTextContent('Log out')
    await expect(input).toHaveValue('')
    input.blur()
  },
}

export const NoResults: Story = {
  render: () => ({
    template: `<hn-command label="Commands">
  <hn-command-item>Renew loans</hn-command-item>
</hn-command>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('combobox'), 'xyz')
    await expect(await canvas.findByText('No results')).toBeVisible()
    await expect(canvas.queryByRole('option')).toBeNull()
  },
}

/** In a dialog, let the search box have focus first. */
export const InDialog: Story = {
  parameters: { docs: { story: { inline: false, height: '480px' } } },
  render: () => ({
    props: { open: true },
    template: `<button hnButton type="button" variant="secondary" (click)="open = true">Commands</button>
<hn-dialog heading="Commands" initialFocus="input" [(open)]="open">
  <hn-command label="Commands">
    <hn-command-item (chosen)="open = false">Renew loans</hn-command-item>
    <hn-command-item (chosen)="open = false">Settings</hn-command-item>
  </hn-command>
</hn-dialog>`,
  }),
  play: async () => {
    const dialog = await screen.findByRole('dialog')
    await waitFor(() =>
      expect(within(dialog).getByRole('combobox')).toHaveFocus(),
    )
  },
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-command label="Commands">
    <hn-command-group label="Donaudampfschifffahrtsgesellschaft">
      <hn-command-item>Tell me when somebody returns this book to the library</hn-command-item>
    </hn-command-group>
  </hn-command>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('listbox')
    await expect(list.scrollWidth).toBe(list.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-command label="الأوامر" placeholder="ابحث">
    <hn-command-item>تجديد القروض <kbd hnKbd>R</kbd></hn-command-item>
    <hn-command-item>الإعدادات</hn-command-item>
  </hn-command>
</div>`,
  }),
}
