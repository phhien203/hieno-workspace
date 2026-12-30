import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/angular/field'
import { description, example } from '../.storybook/example'
import { LanguageField } from './examples/language-field'
import languageFieldSource from './examples/language-field.ts?raw'
import { ReactiveNativeSelect } from './examples/reactive-native-select'
import reactiveNativeSelectSource from './examples/reactive-native-select.ts?raw'
import { HnNativeSelect, HnNativeSelectControl } from './native-select'

const meta: Meta<HnNativeSelect> = {
  title: 'Components/Native Select',
  component: HnNativeSelect,
  subcomponents: {
    HnNativeSelectControl,
    HnField,
    HnLabel,
    HnHelperText,
    HnFieldError,
  },
  // native-select.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnField,
        HnHelperText,
        HnLabel,
        HnNativeSelect,
        HnNativeSelectControl,
      ],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnNativeSelect>

/** A real `<select>`. The browser shows the options. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Language</label>
  <hn-native-select>
    <select hnNativeSelectControl>
      <option>Finnish</option>
      <option>Swedish</option>
      <option>English</option>
    </select>
  </hn-native-select>
  <hn-helper-text>We write to you in this language.</hn-helper-text>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', {
      name: 'Language',
    })
    await expect(select).toHaveStyle({ minHeight: '56px' })
    await expect(description(select)).toBe('We write to you in this language.')

    await userEvent.tab()
    await expect(select).toHaveFocus()
    await expect(select).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.selectOptions(select, 'Swedish')
    await expect(select).toHaveValue('Swedish')

    await userEvent.selectOptions(select, 'Finnish')
    select.blur()
  },
}

/** `<optgroup>` and disabled options work as usual. */
export const Groups: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Library</label>
  <hn-native-select>
    <select hnNativeSelectControl>
      <optgroup label="North">
        <option>Oulu</option>
        <option disabled>Rovaniemi (closed)</option>
      </optgroup>
      <optgroup label="South">
        <option>Turku</option>
      </optgroup>
    </select>
  </hn-native-select>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('option', { name: /Rovaniemi/ }),
    ).toBeDisabled()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Language</label>
  <hn-native-select><select hnNativeSelectControl><option>Finnish</option></select></hn-native-select>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Language</label>
  <hn-native-select><select hnNativeSelectControl><option>Finnish</option></select></hn-native-select>
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Language</label>
  <hn-native-select><select hnNativeSelectControl disabled><option>Finnish</option></select></hn-native-select>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox')
    await expect(select).toBeDisabled()
    await userEvent.tab()
    await expect(select).not.toHaveFocus()
  },
}

/** A field with Signal Forms. The error appears after people leave it. */
export const Invalid: Story = {
  ...example(LanguageField, languageFieldSource),
  render: () => ({ template: `<app-language-field />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const select = canvas.getByRole('combobox', { name: 'Language' })
    await expect(select).toBeRequired()

    await userEvent.tab()
    await userEvent.tab()
    const error = () => canvasElement.querySelector('.hn-field-error-message')
    await waitFor(() => expect(error()).toHaveTextContent('Choose a language'))
    await expect(select).toBeInvalid()

    await userEvent.selectOptions(select, 'sv')
    await waitFor(() => expect(error()).toBeNull())

    await userEvent.selectOptions(select, '')
    await waitFor(() => expect(error()).toBeVisible())
    select.blur()
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Language</label>
  <hn-native-select><select hnNativeSelectControl><option>Finnish</option></select></hn-native-select>
  <hn-helper-text variant="success">We saved your choice.</hn-helper-text>
</hn-field>`,
  }),
}

/** The same field with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveNativeSelect, reactiveNativeSelectSource),
  render: () => ({ template: `<app-reactive-native-select />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('combobox')).toBeRequired()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Fill in this field')).toBeVisible()
  },
}

/** The text of the choice does not go below the icon. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-field>
    <label hnLabel>Association that applies for support this year</label>
    <hn-native-select>
      <select hnNativeSelectControl>
        <option>The Association of Friends of Old Wooden Boats</option>
      </select>
    </hn-native-select>
  </hn-field>
</div>`,
  }),
}

/** The icon changes sides. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field>
    <label hnLabel>اللغة</label>
    <hn-native-select>
      <select hnNativeSelectControl><option>العربية</option></select>
    </hn-native-select>
  </hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const select = canvasElement.querySelector('hn-native-select') as Element
    await expect(getComputedStyle(select, '::after').left).toBe('16px')
  },
}
