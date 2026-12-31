import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { example, description } from '../.storybook/example'
import { LanguageField } from './examples/language-field'
import languageFieldSource from './examples/language-field.tsx?raw'
import { LanguagesField } from './examples/languages-field'
import languagesFieldSource from './examples/languages-field.tsx?raw'
import { HookFormSelect } from './examples/hook-form-select'
import hookFormSelectSource from './examples/hook-form-select.tsx?raw'
import { HnMultiSelect } from '@hieno/react/select'
import { HnSelect } from '@hieno/react/select'
import type { HnSelectGroup, HnSelectOption } from '@hieno/react/select'

const PLACES: HnSelectOption<string>[] = [
  'Espoo',
  'Helsinki',
  'Oulu',
  'Rovaniemi',
  'Tampere',
  'Turku',
  'Vantaa',
].map((label) => ({ value: label.toLowerCase(), label }))

const AREAS: HnSelectGroup<string>[] = [
  {
    label: 'North',
    options: PLACES.filter(({ value }) =>
      ['oulu', 'rovaniemi'].includes(value),
    ),
  },
  {
    label: 'South',
    options: [
      ...PLACES.filter(({ value }) => ['tampere', 'turku'].includes(value)),
      { value: 'hanko', label: 'Hanko', disabled: true },
    ],
  },
]

const meta: Meta<typeof HnSelect> = {
  title: 'Components/Select',
  component: HnSelect,
  subcomponents: {
    HnMultiSelect,
    HnField,
    HnLabel,
    HnHelperText,
    HnFieldError,
  },
  // select.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnSelect>

/** Focus stays on the button, and the arrow keys or letters move through the options. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>City</HnLabel>
      <HnSelect placeholder="Choose a city" options={PLACES} />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'City' })
    await userEvent.tab()
    await expect(select).toHaveFocus()
    await expect(select).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{ArrowDown}')
    await expect(
      await screen.findByRole('listbox', { name: 'City' }),
    ).toBeVisible()
    await expect(screen.getAllByRole('option')).toHaveLength(7)
    await userEvent.keyboard('ou')
    await waitFor(() =>
      expect(screen.getByRole('option', { name: 'Oulu' })).toHaveAttribute(
        'data-highlighted',
      ),
    )
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(select).toHaveTextContent('Oulu'))
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    await expect(select).toHaveFocus()
  },
}

/** The list, with one chosen option. */
export const Open: Story = {
  render: () => (
    <HnField>
      <HnLabel>City</HnLabel>
      <HnSelect
        placeholder="Choose a city"
        options={PLACES}
        defaultValue="oulu"
      />
    </HnField>
  ),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const option = await screen.findByRole('option', { name: 'Oulu' })
    await expect(option).toHaveAttribute('aria-selected', 'true')
  },
}

/** Options in groups, and one that people cannot choose. */
export const Groups: Story = {
  render: () => (
    <HnField>
      <HnLabel>City</HnLabel>
      <HnSelect options={AREAS} />
    </HnField>
  ),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const south = await screen.findByRole('group', { name: 'South' })
    const hanko = within(south).getByRole('option', { name: 'Hanko' })
    await expect(hanko).toHaveAttribute('aria-disabled', 'true')
  },
}

/** `filterable` adds an input that filters the options. Use it for a long list. */
export const Filter: Story = {
  render: () => (
    <HnField>
      <HnLabel>City</HnLabel>
      <HnSelect placeholder="Choose a city" options={PLACES} filterable />
    </HnField>
  ),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const filter = await screen.findByRole('combobox', {
      name: 'Filter the options',
    })
    await waitFor(() => expect(filter).toHaveFocus())
    await userEvent.keyboard('ta')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(2))
    await expect(screen.getByRole('status')).toHaveTextContent('2 results')
  },
}

/** The list says when no option matches. */
export const NoResults: Story = {
  render: () => (
    <HnField>
      <HnLabel>City</HnLabel>
      <HnSelect placeholder="Choose a city" options={PLACES} filterable />
    </HnField>
  ),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await waitFor(() =>
      expect(document.activeElement).toHaveAccessibleName('Filter the options'),
    )
    await userEvent.keyboard('xyz')
    await expect(await screen.findByText('No results')).toBeVisible()
  },
}

/** `HnMultiSelect` takes several choices. Each has a tag that removes it. */
export const Multiple: Story = {
  render: () => (
    <HnField>
      <HnLabel>Cities</HnLabel>
      <HnMultiSelect placeholder="Choose cities" options={PLACES} />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const select = canvas.getByRole('combobox', { name: 'Cities' })
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    for (const name of ['Turku', 'Espoo', 'Oulu']) {
      const option = await screen.findByRole('option', { name })
      await userEvent.keyboard(name.slice(0, 2).toLowerCase())
      await waitFor(() => expect(option).toHaveAttribute('data-highlighted'))
      await userEvent.keyboard('{Enter}')
      await waitFor(() =>
        expect(option).toHaveAttribute('aria-selected', 'true'),
      )
    }
    await expect(select).toHaveTextContent('Espoo, Oulu, Turku')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())

    await userEvent.tab()
    await userEvent.tab()
    await expect(
      canvas.getByRole('button', { name: 'Remove Oulu' }),
    ).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(
      canvas.getByRole('button', { name: 'Remove Turku' }),
    ).toHaveFocus()
    await expect(select).toHaveTextContent('Espoo, Turku')
  },
}

/** The list stays open while people choose, also with a filter. */
export const MultipleOpen: Story = {
  render: () => (
    <HnField>
      <HnLabel>Cities</HnLabel>
      <HnMultiSelect
        placeholder="Choose cities"
        options={PLACES}
        filterable
        defaultValue={['oulu', 'turku']}
      />
    </HnField>
  ),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const list = await screen.findByRole('listbox', { name: 'Cities' })
    await expect(list).toHaveAttribute('aria-multiselectable', 'true')
    await userEvent.click(screen.getByRole('option', { name: 'Espoo' }))
    await expect(screen.getByRole('listbox')).toBeVisible()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>City</HnLabel>
      <HnSelect placeholder="Choose a city" options={PLACES} />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Cities</HnLabel>
      <HnMultiSelect
        placeholder="Choose cities"
        options={PLACES}
        defaultValue={['oulu', 'turku']}
      />
    </HnField>
  ),
}

/** People cannot focus it, and the form does not send it. */
export const Disabled: Story = {
  render: () => (
    <>
      <HnField>
        <HnLabel>City</HnLabel>
        <HnSelect
          placeholder="Choose a city"
          options={PLACES}
          disabled
          defaultValue="oulu"
        />
      </HnField>
      <HnField>
        <HnLabel>Cities</HnLabel>
        <HnMultiSelect
          placeholder="Choose cities"
          options={PLACES}
          disabled
          defaultValue={['oulu', 'turku']}
        />
      </HnField>
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const select of within(canvasElement).getAllByRole('combobox')) {
      await expect(select).toBeDisabled()
    }
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** People can focus and read the choices. */
export const ReadOnly: Story = {
  render: () => (
    <>
      <HnField>
        <HnLabel>City</HnLabel>
        <HnSelect options={PLACES} readOnly defaultValue="oulu" />
      </HnField>
      <HnField>
        <HnLabel>Cities</HnLabel>
        <HnMultiSelect
          options={PLACES}
          readOnly
          defaultValue={['oulu', 'turku']}
        />
      </HnField>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const select = canvas.getByRole('combobox', { name: 'City' })
    await userEvent.tab()
    await expect(select).toHaveFocus()
    await expect(select).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(screen.queryByRole('listbox')).toBeNull()
    await userEvent.tab()
    await expect(canvas.getByRole('combobox', { name: 'Cities' })).toHaveFocus()
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** The error appears after people leave, not when the list closes. */
export const Invalid: Story = {
  ...example(languageFieldSource),
  render: () => <LanguageField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const select = canvas.getByRole('combobox', { name: 'Language' })
    await expect(select).toBeRequired()
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    await screen.findByRole('listbox')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    const message = 'Choose a language'
    await expect(
      canvas.queryByText(message, { selector: '.hn-field-error *' }),
    ).toBeNull()

    await userEvent.tab()
    await expect(
      await canvas.findByText(message, { selector: '.hn-field-error *' }),
    ).toBeVisible()
    await expect(select).toHaveAttribute('aria-invalid', 'true')
    await waitFor(() => expect(description(select)).toContain(message))
  },
}

/** `validate` gets the chosen values, one on each line. */
export const MultipleInvalid: Story = {
  ...example(languagesFieldSource),
  render: () => <LanguagesField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Choose at least one language'),
    ).toBeVisible()
  },
}

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookFormSelectSource),
  render: () => <HookFormSelect />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('combobox')).toBeRequired()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => (
    <HnField>
      <HnLabel>City</HnLabel>
      <HnSelect
        placeholder="Choose a city"
        options={PLACES}
        defaultValue="oulu"
      />
      <HnHelperText variant="success">We saved your change.</HnHelperText>
    </HnField>
  ),
}

/** The button shows one line. The tags and options wrap. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Associations that take part in the application</HnLabel>
        <HnMultiSelect
          options={[
            {
              value: 'boats',
              label: 'The Association of Friends of Old Wooden Boats',
            },
            { value: 'choir', label: 'The Northern Neighbourhood Choir' },
          ]}
          defaultValue={['boats', 'choir']}
        />
      </HnField>
    </div>
  ),
}

/** The icons change sides, and the list has the same direction. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>المدينة</HnLabel>
        <HnSelect
          options={[
            { value: 'oulu', label: 'أولو' },
            { value: 'turku', label: 'توركو' },
          ]}
          defaultValue="oulu"
        />
      </HnField>
    </div>
  ),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const list = await screen.findByRole('listbox')
    await expect(list).toHaveStyle({ direction: 'rtl' })
  },
}
