import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { example, description } from '../.storybook/example'
import { LanguageField } from './examples/language-field'
import languageFieldSource from './examples/language-field.ts?raw'
import { LanguagesField } from './examples/languages-field'
import languagesFieldSource from './examples/languages-field.ts?raw'
import { ReactiveSelect } from './examples/reactive-select'
import reactiveSelectSource from './examples/reactive-select.ts?raw'
import { HnMultiSelect } from './multi-select'
import { HnSelect } from './select'
import type { HnSelectGroup, HnSelectOption } from './select-base'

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

const meta: Meta<HnSelect<string>> = {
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
  decorators: [
    moduleMetadata({
      imports: [HnField, HnHelperText, HnLabel, HnMultiSelect, HnSelect],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnSelect<string>>

/** Focus stays on the button, and the arrow keys or letters move through the options. */
export const Default: Story = {
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select placeholder="Choose a city" [options]="places" />
</hn-field>`,
  }),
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
    // `userEvent` does not send the key codes that the arrow keys need inside the list. The
    // tests in `e2e` cover them.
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
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select placeholder="Choose a city" [options]="places" value="oulu" />
</hn-field>`,
  }),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const option = await screen.findByRole('option', { name: 'Oulu' })
    await expect(option).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowDown}')
  },
}

/** Options in groups, and one that people cannot choose. */
export const Groups: Story = {
  render: () => ({
    props: { areas: AREAS },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select [options]="areas" />
</hn-field>`,
  }),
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
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select placeholder="Choose a city" [options]="places" filterable />
</hn-field>`,
  }),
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
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select placeholder="Choose a city" [options]="places" filterable />
</hn-field>`,
  }),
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

/** `hn-multi-select` takes several choices. Each has a tag that removes it. */
export const Multiple: Story = {
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>Cities</label>
  <hn-multi-select placeholder="Choose cities" [options]="places" />
</hn-field>`,
  }),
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
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>Cities</label>
  <hn-multi-select placeholder="Choose cities" [options]="places" filterable [value]="['oulu', 'turku']" />
</hn-field>`,
  }),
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
  parameters: { pseudo: { hover: true } },
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select placeholder="Choose a city" [options]="places" />
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>Cities</label>
  <hn-multi-select placeholder="Choose cities" [options]="places" [value]="['oulu', 'turku']" />
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select placeholder="Choose a city" [options]="places" disabled value="oulu" />
</hn-field>
<hn-field>
  <label hnLabel>Cities</label>
  <hn-multi-select placeholder="Choose cities" [options]="places" disabled [value]="['oulu', 'turku']" />
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    for (const select of within(canvasElement).getAllByRole('combobox')) {
      await expect(select).toBeDisabled()
    }
    await userEvent.tab()
    await expect(document.body).toHaveFocus()
  },
}

/** People can focus and read the choices. With Signal Forms, use the `readonly()` rule. */
export const ReadOnly: Story = {
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select [options]="places" readonly value="oulu" />
</hn-field>
<hn-field>
  <label hnLabel>Cities</label>
  <hn-multi-select [options]="places" readonly [value]="['oulu', 'turku']" />
</hn-field>`,
  }),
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

/** A field with Signal Forms. The error appears after people leave, not when the list closes. */
export const Invalid: Story = {
  ...example(LanguageField, languageFieldSource),
  render: () => ({
    template: `<app-language-field />`,
  }),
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

/** Several choices with Signal Forms. */
export const MultipleInvalid: Story = {
  ...example(LanguagesField, languagesFieldSource),
  render: () => ({
    template: `<app-languages-field />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Choose at least one language'),
    ).toBeVisible()
  },
}

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveSelect, reactiveSelectSource),
  render: () => ({
    template: `<app-reactive-select />`,
  }),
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
  render: () => ({
    props: { places: PLACES },
    template: `<hn-field>
  <label hnLabel>City</label>
  <hn-select placeholder="Choose a city" [options]="places" value="oulu" />
  <hn-helper-text variant="success">We saved your change.</hn-helper-text>
</hn-field>`,
  }),
}

/** The button shows one line. The tags and options wrap. */
export const LongTexts: Story = {
  render: () => ({
    props: {
      associations: [
        {
          value: 'boats',
          label: 'The Association of Friends of Old Wooden Boats',
        },
        { value: 'choir', label: 'The Northern Neighbourhood Choir' },
      ],
    },
    template: `<div style="inline-size: 16rem">
<hn-field>
  <label hnLabel>Associations that take part in the application</label>
  <hn-multi-select [options]="associations" [value]="['boats', 'choir']" />
</hn-field>
</div>`,
  }),
}

/** The icons change sides, and the list has the same direction. */
export const RightToLeft: Story = {
  render: () => ({
    props: {
      places: [
        { value: 'oulu', label: 'أولو' },
        { value: 'turku', label: 'توركو' },
      ],
    },
    template: `<div dir="rtl" lang="ar">
<hn-field>
  <label hnLabel>المدينة</label>
  <hn-select [options]="places" value="oulu" />
</hn-field>
</div>`,
  }),
  play: async () => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const list = await screen.findByRole('listbox')
    await expect(list).toHaveStyle({ direction: 'rtl' })
  },
}
