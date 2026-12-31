import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnFieldError, HnLabel } from '@hieno/react/field'
import { example } from '../.storybook/example'
import { PlaceSearch } from './examples/place-search'
import placeSearchSource from './examples/place-search.tsx?raw'
import { HookFormSearchInput } from './examples/hook-form-search-input'
import hookFormSearchInputSource from './examples/hook-form-search-input.tsx?raw'
import { HnSearchInput } from '@hieno/react/search-input'

const meta: Meta<typeof HnSearchInput> = {
  title: 'Components/Search Input',
  component: HnSearchInput,
  subcomponents: { HnField, HnLabel, HnFieldError },
  // search-input.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnSearchInput>

/** The button to clear the text appears with the text. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Search the site</HnLabel>
      <HnSearchInput />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('searchbox', { name: 'Search the site' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('library')
    const clear = await canvas.findByRole('button', { name: 'Clear' })
    await userEvent.tab()
    await expect(clear).toHaveFocus()
    await expect(clear).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue('')
    await expect(input).toHaveFocus()
    await waitFor(() =>
      expect(canvas.queryByRole('button', { name: 'Clear' })).toBeNull(),
    )
  },
}

/** Suggestions while people type. */
export const Suggestions: Story = {
  ...example(placeSearchSource),
  render: () => <PlaceSearch />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox', { name: 'Municipality' })
    await userEvent.tab()
    await userEvent.keyboard('ou')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3))
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(input).toHaveValue('Oulu')
    await expect(
      await canvas.findByText('You searched for Oulu.'),
    ).toBeVisible()

    await userEvent.keyboard('{Backspace}{Backspace}')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('option')).toBeNull())
    await expect(input).toHaveValue('Ou')
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect(
      screen.getByRole('option', { name: 'Oulainen' }),
    ).toHaveAttribute('aria-selected', 'true')
  },
}

export const WithText: Story = {
  render: () => (
    <HnField>
      <HnLabel>Search the site</HnLabel>
      <HnSearchInput defaultValue="library" />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole('button', { name: 'Clear' }),
    ).toBeVisible()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Search the site</HnLabel>
      <HnSearchInput defaultValue="library" />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Search the site</HnLabel>
      <HnSearchInput defaultValue="library" />
    </HnField>
  ),
}

/** The button follows the input. */
export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Search the site</HnLabel>
      <HnSearchInput disabled defaultValue="library" />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Search' })
    await waitFor(() => expect(button).toBeDisabled())
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** People can focus and copy the text. There are no buttons, because they would do nothing. */
export const ReadOnly: Story = {
  render: () => (
    <HnField>
      <HnLabel>Search the site</HnLabel>
      <HnSearchInput readOnly defaultValue="library" />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await expect(canvas.getByRole('searchbox')).toHaveFocus()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** The error appears after people leave the input and its buttons. */
export const Invalid: Story = {
  ...example(placeSearchSource),
  render: () => <PlaceSearch />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Search' })).toHaveFocus()
    await expect(canvas.queryByText('Enter a municipality')).toBeNull()
    await userEvent.tab()
    await expect(await canvas.findByText('Enter a municipality')).toBeVisible()
    await expect(canvas.getByRole('combobox')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  },
}

/** A search without suggestions, with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormSearchInputSource),
  render: () => <HookFormSearchInput />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('library')
    await canvas.findByRole('button', { name: 'Clear' })
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(
      await canvas.findByText('You searched for library.'),
    ).toBeVisible()
  },
}

/** A long label wraps, and the buttons do not cover the text. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Search the applications of every association</HnLabel>
        <HnSearchInput defaultValue="The Association of Friends of Old Wooden Boats" />
      </HnField>
    </div>
  ),
}

/** The buttons change sides. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>البحث في الموقع</HnLabel>
        <HnSearchInput
          texts={{ search: 'بحث', clear: 'مسح' }}
          defaultValue="مكتبة"
        />
      </HnField>
    </div>
  ),
}
