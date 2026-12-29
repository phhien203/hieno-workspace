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
  HnLegend,
} from '@hieno/angular/field'
import { HnSelectionGroup } from '@hieno/angular/selection-group'
import { description, example } from '../.storybook/example'
import { DeliveryGroup } from './examples/delivery-group'
import deliveryGroupSource from './examples/delivery-group.ts?raw'
import { ReactiveRadioButtons } from './examples/reactive-radio-buttons'
import reactiveRadioButtonsSource from './examples/reactive-radio-buttons.ts?raw'
import { HnRadioButton } from './radio-button'

const meta: Meta<HnRadioButton> = {
  title: 'Components/Radio Button',
  component: HnRadioButton,
  subcomponents: {
    HnSelectionGroup,
    HnLegend,
    HnField,
    HnLabel,
    HnHelperText,
    HnFieldError,
  },
  // radio-button.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnField,
        HnHelperText,
        HnLabel,
        HnLegend,
        HnRadioButton,
        HnSelectionGroup,
      ],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnRadioButton>

/** Radio buttons are always in a group, so that arrow keys move between them. */
export const Default: Story = {
  render: () => ({
    template: `<fieldset hnSelectionGroup>
  <legend hnLegend>Delivery</legend>
  <hn-field>
    <input type="radio" hnRadioButton value="post" checked />
    <label hnLabel>Post</label>
  </hn-field>
  <hn-field>
    <input type="radio" hnRadioButton value="pickup" />
    <label hnLabel>Pick up from the library</label>
  </hn-field>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('radiogroup', { name: 'Delivery' }),
    ).toBeVisible()
    const post = canvas.getByRole('radio', { name: 'Post' })
    const pickup = canvas.getByRole('radio', {
      name: 'Pick up from the library',
    })
    await expect(post).toHaveStyle({ height: '24px', width: '24px' })

    await userEvent.tab()
    await expect(post).toHaveFocus()
    await expect(post).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{ArrowDown}')
    await expect(pickup).toHaveFocus()
    await expect(pickup).toBeChecked()
    await expect(post).not.toBeChecked()

    // The group is one tab stop.
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )

    await userEvent.click(canvas.getByText('Post'))
    await expect(post).toBeChecked()
    post.blur()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<fieldset hnSelectionGroup>
  <legend hnLegend>Delivery</legend>
  <hn-field>
    <input type="radio" hnRadioButton value="post" checked />
    <label hnLabel>Post</label>
  </hn-field>
  <hn-field>
    <input type="radio" hnRadioButton value="pickup" />
    <label hnLabel>Pick up from the library</label>
  </hn-field>
</fieldset>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focus: true, focusVisible: true } },
  render: () => ({
    template: `<fieldset hnSelectionGroup>
  <legend hnLegend>Delivery</legend>
  <hn-field>
    <input type="radio" hnRadioButton value="post" checked />
    <label hnLabel>Post</label>
  </hn-field>
  <hn-field>
    <input type="radio" hnRadioButton value="pickup" />
    <label hnLabel>Pick up from the library</label>
  </hn-field>
</fieldset>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<fieldset hnSelectionGroup>
  <legend hnLegend>Delivery</legend>
  <hn-field>
    <input type="radio" hnRadioButton value="post" disabled checked />
    <label hnLabel>Post</label>
  </hn-field>
  <hn-field>
    <input type="radio" hnRadioButton value="pickup" disabled />
    <label hnLabel>Pick up from the library</label>
  </hn-field>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

/** A group with Signal Forms. The group shows one error for all of its options. */
export const Invalid: Story = {
  ...example(DeliveryGroup, deliveryGroupSource),
  render: () => ({ template: `<app-delivery-group />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = canvas.getByRole('radiogroup', { name: 'Delivery' })
    const message = 'Choose how you want your order'
    await expect(group).toBeRequired()

    await userEvent.tab()
    await expect(canvas.queryByText(message)).toBeNull()
    await userEvent.tab()
    await expect(await canvas.findByText(message)).toBeVisible()
    await expect(group).toBeInvalid()
    await waitFor(() => expect(description(group)).toBe(message))
    await expect(description(canvas.getByRole('radio', { name: 'Post' }))).toBe(
      'Takes three days.',
    )
  },
}

/** The same group with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveRadioButtons, reactiveRadioButtonsSource),
  render: () => ({ template: `<app-reactive-radio-buttons />` }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('radiogroup')).toBeRequired()

    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(canvas.getByRole('radio', { name: 'Post' })).toBeChecked()
    await userEvent.keyboard('{ArrowDown}')
    await expect(
      canvas.getByRole('radio', { name: 'Pick up from the library' }),
    ).toBeChecked()
    await userEvent.tab()
    await expect(canvas.getByRole('radiogroup')).toBeValid()
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <fieldset hnSelectionGroup>
    <legend hnLegend>التسليم</legend>
    <hn-field>
      <input type="radio" hnRadioButton value="post" checked />
      <label hnLabel>البريد</label>
    </hn-field>
    <hn-field>
      <input type="radio" hnRadioButton value="pickup" />
      <label hnLabel>الاستلام من المكتبة</label>
    </hn-field>
  </fieldset>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const radio = canvasElement.querySelector('input')
    const label = canvasElement.querySelector('label')
    await expect(radio?.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      label?.getBoundingClientRect().right ?? Infinity,
    )
  },
}

/** A long label wraps next to the radio button, which keeps its size. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <fieldset hnSelectionGroup required>
    <legend hnLegend>How do you want to receive the decision on your application?</legend>
    <hn-field>
      <input type="radio" hnRadioButton value="post" />
      <label hnLabel>By post to the address of the association that applies</label>
      <hn-helper-text>Letters arrive three to five working days after the decision.</hn-helper-text>
    </hn-field>
  </fieldset>
</div>`,
  }),
}
