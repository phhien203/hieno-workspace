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
import { HnCheckbox } from './checkbox'
import { ReactiveCheckbox } from './examples/reactive-checkbox'
import reactiveCheckboxSource from './examples/reactive-checkbox.ts?raw'
import { TermsField } from './examples/terms-field'
import termsFieldSource from './examples/terms-field.ts?raw'

const meta: Meta<HnCheckbox> = {
  title: 'Components/Checkbox',
  component: HnCheckbox,
  subcomponents: { HnField, HnLabel, HnHelperText, HnFieldError },
  // checkbox.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnCheckbox, HnField, HnHelperText, HnLabel] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnCheckbox>

/** The label comes after the checkbox. Pressing either one changes it. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <input type="checkbox" hnCheckbox />
  <label hnLabel>Send me the newsletter</label>
  <hn-helper-text>Once a month, by email.</hn-helper-text>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const checkbox = canvas.getByRole('checkbox', {
      name: 'Send me the newsletter',
    })
    await expect(description(checkbox)).toBe('Once a month, by email.')
    await expect(checkbox).toHaveStyle({ height: '24px', width: '24px' })

    await userEvent.tab()
    await expect(checkbox).toHaveFocus()
    await expect(checkbox).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard(' ')
    await expect(checkbox).toBeChecked()

    await userEvent.click(canvas.getByText('Send me the newsletter'))
    await expect(checkbox).not.toBeChecked()
    checkbox.blur()
  },
}

export const Checked: Story = {
  render: () => ({
    template: `<hn-field>
  <input type="checkbox" hnCheckbox checked />
  <label hnLabel>Send me the newsletter</label>
</hn-field>`,
  }),
}

/** For a checkbox that stands for several others, of which some are selected. */
export const Indeterminate: Story = {
  render: () => ({
    template: `<hn-field>
  <input type="checkbox" hnCheckbox [indeterminate]="true" />
  <label hnLabel>All topics</label>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('checkbox'),
    ).toBePartiallyChecked()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <input type="checkbox" hnCheckbox />
  <label hnLabel>Not selected</label>
</hn-field>
<br />
<hn-field>
  <input type="checkbox" hnCheckbox checked />
  <label hnLabel>Selected</label>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <input type="checkbox" hnCheckbox />
  <label hnLabel>Not selected</label>
</hn-field>
<br />
<hn-field>
  <input type="checkbox" hnCheckbox checked />
  <label hnLabel>Selected</label>
</hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <input type="checkbox" hnCheckbox disabled />
  <label hnLabel>Not selected</label>
</hn-field>
<br />
<hn-field>
  <input type="checkbox" hnCheckbox disabled checked />
  <label hnLabel>Selected</label>
</hn-field>
<br />
<hn-field>
  <input type="checkbox" hnCheckbox disabled [indeterminate]="true" />
  <label hnLabel>Partly selected</label>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A field with Signal Forms. A required checkbox has to be selected. */
export const Invalid: Story = {
  ...example(TermsField, termsFieldSource),
  render: () => ({ template: `<app-terms-field />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const checkbox = canvas.getByRole('checkbox', {
      name: 'I accept the terms of use',
    })
    const message = 'Accept the terms of use to continue'
    await expect(checkbox).toBeRequired()

    await userEvent.tab()
    await expect(canvas.queryByText(message)).toBeNull()
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(checkbox).toBeInvalid()
    await waitFor(() => expect(description(checkbox)).toBe(message))

    await userEvent.tab({ shift: true })
    await userEvent.keyboard(' ')
    await waitFor(() => expect(canvas.queryByText(message)).toBeNull())

    await userEvent.keyboard(' ')
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
  },
}

/** The same field with Reactive Forms and `Validators.requiredTrue`. */
export const ReactiveForms: Story = {
  ...example(ReactiveCheckbox, reactiveCheckboxSource),
  render: () => ({ template: `<app-reactive-checkbox />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('checkbox')).toBeRequired()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Accept the terms of use to continue'),
    ).toBeVisible()
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field>
    <input type="checkbox" hnCheckbox checked />
    <label hnLabel>أرسلوا لي النشرة الإخبارية</label>
  </hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const checkbox = canvasElement.querySelector('input')
    const label = canvasElement.querySelector('label')
    await expect(checkbox?.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      label?.getBoundingClientRect().right ?? Infinity,
    )
  },
}

/** A long label wraps next to the checkbox, which keeps its size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-field>
    <input type="checkbox" hnCheckbox required />
    <label hnLabel>I have read how the association uses the information in this application</label>
    <hn-helper-text>You can ask us to delete the information at any time.</hn-helper-text>
  </hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('input')).toHaveStyle({
      height: '24px',
      width: '24px',
    })
  },
}
