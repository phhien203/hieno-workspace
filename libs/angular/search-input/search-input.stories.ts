import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnHelperText, HnLabel } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { example } from '../.storybook/example'
import { PlaceSearch } from './examples/place-search'
import placeSearchSource from './examples/place-search.ts?raw'
import { ReactiveSearchInput } from './examples/reactive-search-input'
import reactiveSearchInputSource from './examples/reactive-search-input.ts?raw'
import { HnSearchInput } from './search-input'

const meta: Meta<HnSearchInput> = {
  title: 'Components/Search Input',
  component: HnSearchInput,
  subcomponents: { HnInput, HnField, HnLabel, HnHelperText },
  // search-input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnField, HnHelperText, HnInput, HnLabel, HnSearchInput],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnSearchInput>

/** The button to clear the text appears with the text. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Search the site</label>
  <hn-search-input>
    <input hnInput type="search" />
  </hn-search-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('searchbox', { name: 'Search the site' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await userEvent.keyboard('library')
    await userEvent.click(await canvas.findByRole('button', { name: 'Clear' }))
    await expect(input).toHaveValue('')
    await expect(input).toHaveFocus()
    await waitFor(() =>
      expect(canvas.queryByRole('button', { name: 'Clear' })).toBeNull(),
    )
  },
}

/** Suggestions while people type, with Signal Forms. */
export const Suggestions: Story = {
  ...example(PlaceSearch, placeSearchSource),
  render: () => ({
    template: `<app-place-search />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox', { name: 'Municipality' })
    await userEvent.click(input)
    await userEvent.keyboard('ou')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3))
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(input).toHaveValue('Oulu')
    await expect(
      await canvas.findByText('You searched for Oulu.'),
    ).toBeVisible()

    await userEvent.keyboard('{Backspace}{Backspace}')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect(
      screen.getByRole('option', { name: 'Oulainen' }),
    ).toHaveAttribute('aria-selected', 'true')
  },
}

export const WithText: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Search the site</label>
  <hn-search-input>
    <input hnInput type="search" value="library" />
  </hn-search-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole('button', { name: 'Clear' }),
    ).toBeVisible()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Search the site</label>
  <hn-search-input>
    <input hnInput type="search" value="library" />
  </hn-search-input>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Search the site</label>
  <hn-search-input>
    <input hnInput type="search" value="library" />
  </hn-search-input>
</hn-field>`,
  }),
}

/** The button follows the input. With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Search the site</label>
  <hn-search-input>
    <input hnInput type="search" disabled value="library" />
  </hn-search-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Search' })
    await waitFor(() => expect(button).toBeDisabled())
  },
}

/** A search without suggestions, with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveSearchInput, reactiveSearchInputSource),
  render: () => ({
    template: `<app-reactive-search-input />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('searchbox'), 'library{Enter}')
    await expect(
      await canvas.findByText('You searched for library.'),
    ).toBeVisible()
  },
}

/** A long label wraps, and the buttons do not cover the text. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
<hn-field>
  <label hnLabel>Search the applications of every association</label>
  <hn-search-input>
    <input hnInput type="search" value="The Association of Friends of Old Wooden Boats" />
  </hn-search-input>
</hn-field>
</div>`,
  }),
}

/** The buttons change sides. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
<hn-field>
  <label hnLabel>البحث في الموقع</label>
  <hn-search-input [texts]="{ search: 'بحث', clear: 'مسح' }">
    <input hnInput type="search" value="مكتبة" />
  </hn-search-input>
</hn-field>
</div>`,
  }),
}
