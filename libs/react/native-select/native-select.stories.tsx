import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
} from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { LanguageField } from './examples/language-field'
import languageFieldSource from './examples/language-field.tsx?raw'
import { HookNativeSelect } from './examples/hook-native-select'
import hookNativeSelectSource from './examples/hook-native-select.tsx?raw'
import { HnNativeSelect } from '@hieno/react/native-select'

const meta: Meta<typeof HnNativeSelect> = {
  title: 'Components/Native Select',
  component: HnNativeSelect,
  subcomponents: {
    HnField,
    HnLabel,
    HnHelperText,
    HnFieldError,
  },
  // native-select.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnNativeSelect>

/** A real `<select>`. The browser shows the options. */
export const Default: Story = {
  render: () => (
    <HnField>
      <HnLabel>Language</HnLabel>

      <HnNativeSelect>
        <option>Finnish</option>
        <option>Swedish</option>
        <option>English</option>
      </HnNativeSelect>

      <HnHelperText>We write to you in this language.</HnHelperText>
    </HnField>
  ),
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
  render: () => (
    <HnField>
      <HnLabel>Library</HnLabel>

      <HnNativeSelect>
        <optgroup label="North">
          <option>Oulu</option>
          <option disabled>Rovaniemi (closed)</option>
        </optgroup>
        <optgroup label="South">
          <option>Turku</option>
        </optgroup>
      </HnNativeSelect>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('option', { name: /Rovaniemi/ }),
    ).toBeDisabled()
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnNativeSelect>
        <option>Finnish</option>
      </HnNativeSelect>
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focus: true, focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnNativeSelect>
        <option>Finnish</option>
      </HnNativeSelect>
    </HnField>
  ),
}

export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnNativeSelect disabled>
        <option>Finnish</option>
      </HnNativeSelect>
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox')
    await expect(select).toBeDisabled()
    await userEvent.tab()
    await expect(select).not.toHaveFocus()
  },
}

/** A field. The error appears after people leave it. */
export const Invalid: Story = {
  ...example(languageFieldSource),
  render: () => <LanguageField />,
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
  render: () => (
    <HnField>
      <HnLabel>Language</HnLabel>
      <HnNativeSelect>
        <option>Finnish</option>
      </HnNativeSelect>
      <HnHelperText variant="success">We saved your choice.</HnHelperText>
    </HnField>
  ),
}

/** The same field with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookNativeSelectSource),
  render: () => <HookNativeSelect />,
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
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnField>
        <HnLabel>Association that applies for support this year</HnLabel>

        <HnNativeSelect>
          <option>The Association of Friends of Old Wooden Boats</option>
        </HnNativeSelect>
      </HnField>
    </div>
  ),
}

/** The icon changes sides. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>اللغة</HnLabel>

        <HnNativeSelect>
          <option>العربية</option>
        </HnNativeSelect>
      </HnField>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const select = canvasElement.querySelector('.hn-native-select') as Element
    await expect(getComputedStyle(select, '::after').left).toBe('16px')
  },
}
