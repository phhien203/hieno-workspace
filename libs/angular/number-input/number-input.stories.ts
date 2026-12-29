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
import { HnInput } from '@hieno/angular/input'
import { description, example } from '../.storybook/example'
import { GuestsField } from './examples/guests-field'
import guestsFieldSource from './examples/guests-field.ts?raw'
import { ReactiveNumberInput } from './examples/reactive-number-input'
import reactiveNumberInputSource from './examples/reactive-number-input.ts?raw'
import { HnNumberInput } from './number-input'

const meta: Meta<HnNumberInput> = {
  title: 'Components/Number Input',
  component: HnNumberInput,
  subcomponents: { HnInput, HnField, HnLabel, HnHelperText, HnFieldError },
  // number-input.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnField, HnHelperText, HnInput, HnLabel, HnNumberInput],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnNumberInput>

/** The buttons use the native `min`, `max` and `step` of the input. */
export const Default: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Guests</label>
  <hn-number-input>
    <input hnInput type="number" min="1" max="12" value="2" />
  </hn-number-input>
  <hn-helper-text>The sauna has room for 12 people.</hn-helper-text>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = within(canvas.getByRole('group', { name: 'Guests' }))
    const input = group.getByRole('spinbutton', { name: 'Guests' })
    const decrease = group.getByRole('button', { name: 'Decrease' })
    const increase = group.getByRole('button', { name: 'Increase' })

    await userEvent.tab()
    await expect(input).toHaveFocus()
    await expect(input).toHaveStyle({ outlineStyle: 'solid' })

    await userEvent.tab()
    await expect(decrease).toHaveFocus()
    await expect(decrease).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue(1)
    // At the limit, the value stays the same.
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue(1)

    await userEvent.tab()
    await expect(increase).toHaveFocus()
    await expect(increase).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard(' ')
    await expect(input).toHaveValue(2)
    await expect(
      canvasElement.querySelector('.hn-number-input-status'),
    ).toHaveTextContent('2')
    await userEvent.tab()
  },
}

/** Without the buttons, for numbers that people know, such as a year. */
export const WithoutButtons: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Year of birth</label>
  <input hnInput type="number" />
</hn-field>`,
  }),
}

/** Write the unit in the label. */
export const UnitAndStep: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Rent (€)</label>
  <hn-number-input>
    <input hnInput type="number" min="0" step="50" value="600" />
  </hn-number-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }))
    await expect(canvas.getByRole('spinbutton')).toHaveValue(650)
    await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }))
    await expect(canvas.getByRole('spinbutton')).toHaveValue(600)
    await userEvent.tab()
    await userEvent.tab()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Guests</label>
  <hn-number-input>
    <input hnInput type="number" value="2" />
  </hn-number-input>
</hn-field>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Guests</label>
  <hn-number-input>
    <input hnInput type="number" value="2" />
  </hn-number-input>
</hn-field>`,
  }),
}

/** The buttons follow the input. With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Guests</label>
  <hn-number-input>
    <input hnInput type="number" disabled value="2" />
  </hn-number-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const button of canvas.getAllByRole('button')) {
      await waitFor(() => expect(button).toBeDisabled())
    }
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** Without buttons, because people cannot change the value. */
export const ReadOnly: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Guests</label>
  <hn-number-input>
    <input hnInput type="number" readonly value="2" />
  </hn-number-input>
</hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
  },
}

/** A field with Signal Forms. The rules `min()` and `max()` also limit the buttons. */
export const Invalid: Story = {
  ...example(GuestsField, guestsFieldSource),
  render: () => ({ template: `<app-guests-field />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('spinbutton')
    await userEvent.tab()
    await userEvent.keyboard('13')
    await userEvent.tab()
    await expect(canvas.queryByText('Enter 12 or less')).toBeNull()
    await userEvent.tab()
    await userEvent.tab()
    await expect(await canvas.findByText('Enter 12 or less')).toBeVisible()
    await expect(input).toBeInvalid()
    await waitFor(() =>
      expect(description(input)).toContain('Enter 12 or less'),
    )

    await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }))
    await expect(input).toHaveValue(12)
    await waitFor(() =>
      expect(canvas.queryByText('Enter 12 or less')).toBeNull(),
    )

    await userEvent.clear(input)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      await canvas.findByText('Enter the number of guests'),
    ).toBeVisible()
  },
}

/** The same field with Reactive Forms, where the input needs its own `min` and `max`. */
export const ReactiveForms: Story = {
  ...example(ReactiveNumberInput, reactiveNumberInputSource),
  render: () => ({ template: `<app-reactive-number-input />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }))
    await expect(canvas.getByRole('spinbutton')).toHaveValue(1)
    await userEvent.tab()
    await expect(canvas.getByRole('spinbutton')).toBeValid()
  },
}

/** The buttons change sides. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field>
    <label hnLabel>الضيوف</label>
    <hn-number-input [texts]="{ decrease: 'تقليل', increase: 'زيادة' }">
      <input hnInput type="number" value="2" />
    </hn-number-input>
  </hn-field>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const decrease = canvas.getByRole('button', { name: 'تقليل' })
    const increase = canvas.getByRole('button', { name: 'زيادة' })
    await expect(decrease.getBoundingClientRect().left).toBeGreaterThan(
      increase.getBoundingClientRect().left,
    )
  },
}

/** Helper text with the variant `success` also changes the edge. */
export const Success: Story = {
  render: () => ({
    template: `<hn-field>
  <label hnLabel>Members</label>
  <hn-number-input>
    <input hnInput type="number" value="1234567" />
  </hn-number-input>
  <hn-helper-text variant="success">We saved your change.</hn-helper-text>
</hn-field>`,
  }),
}

/** Long texts wrap, and the buttons keep their size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <hn-field>
    <label hnLabel>Members of the association that applies for support</label>
    <hn-number-input>
      <input hnInput type="number" value="1234567" />
    </hn-number-input>
    <hn-helper-text>You can change this later in the settings of the association.</hn-helper-text>
  </hn-field>
</div>`,
  }),
}
