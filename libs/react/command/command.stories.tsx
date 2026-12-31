import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import {
  HnDialog,
  HnDialogBody,
  HnDialogContent,
  HnDialogHeader,
  HnDialogHeading,
  HnDialogTrigger,
} from '@hieno/react/dialog'
import { HnKbd } from '@hieno/react/kbd'
import { HnCommand, HnCommandGroup, HnCommandItem } from '@hieno/react/command'

const meta: Meta<typeof HnCommand> = {
  title: 'Components/Command',
  component: HnCommand,
  subcomponents: { HnCommandGroup, HnCommandItem },
  // command.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnCommand>

function DefaultExample() {
  const [chosen, setChosen] = useState('')
  return (
    <>
      <HnCommand label="Commands" placeholder="Search for a command">
        <HnCommandGroup label="Loans">
          <HnCommandItem onChoose={() => setChosen('Renew')}>
            Renew loans <HnKbd>R</HnKbd>
          </HnCommandItem>
          <HnCommandItem disabled>Return a book</HnCommandItem>
        </HnCommandGroup>
        <HnCommandGroup label="Account">
          <HnCommandItem
            keywords="profile"
            onChoose={() => setChosen('Settings')}
          >
            Settings
          </HnCommandItem>
          <HnCommandItem onChoose={() => setChosen('Log out')}>
            Log out
          </HnCommandItem>
        </HnCommandGroup>
      </HnCommand>
      <p role="status" style={{ fontFamily: 'var(--hn-body-font-family)' }}>
        {chosen}
      </p>
    </>
  )
}

/** Focus stays in the search box. The arrow keys move in the list. */
export const Default: Story = {
  render: () => <DefaultExample />,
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
  render: () => (
    <HnCommand label="Commands">
      <HnCommandItem>Renew loans</HnCommandItem>
    </HnCommand>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('combobox'), 'xyz')
    await expect(await canvas.findByText('No results')).toBeVisible()
    await expect(canvas.queryByRole('option')).toBeNull()
  },
}

function InDialogExample() {
  const [open, setOpen] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <HnDialog open={open} onOpenChange={setOpen}>
      <HnDialogTrigger
        render={
          <HnButton type="button" variant="secondary">
            Commands
          </HnButton>
        }
      />
      <HnDialogContent initialFocus={inputRef}>
        <HnDialogHeader>
          <HnDialogHeading>Commands</HnDialogHeading>
        </HnDialogHeader>
        <HnDialogBody>
          <HnCommand label="Commands" inputRef={inputRef}>
            <HnCommandItem onChoose={() => setOpen(false)}>
              Renew loans
            </HnCommandItem>
            <HnCommandItem onChoose={() => setOpen(false)}>
              Settings
            </HnCommandItem>
          </HnCommand>
        </HnDialogBody>
      </HnDialogContent>
    </HnDialog>
  )
}

/** In a dialog, let the search box have focus first. */
export const InDialog: Story = {
  parameters: { docs: { story: { inline: false, height: '480px' } } },
  render: () => <InDialogExample />,
  play: async () => {
    const dialog = await screen.findByRole('dialog')
    await waitFor(() =>
      expect(within(dialog).getByRole('combobox')).toHaveFocus(),
    )
  },
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnCommand label="Commands">
        <HnCommandGroup label="Donaudampfschifffahrtsgesellschaft">
          <HnCommandItem>
            Tell me when somebody returns this book to the library
          </HnCommandItem>
        </HnCommandGroup>
      </HnCommand>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('listbox')
    await expect(list.scrollWidth).toBe(list.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnCommand label="الأوامر" placeholder="ابحث">
        <HnCommandItem>
          تجديد القروض <HnKbd>R</HnKbd>
        </HnCommandItem>
        <HnCommandItem>الإعدادات</HnCommandItem>
      </HnCommand>
    </div>
  ),
}
