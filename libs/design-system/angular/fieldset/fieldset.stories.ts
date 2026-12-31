import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnField, HnHelperText, HnLabel, HnLegend } from '@hieno/angular/field'
import { HnInput } from '@hieno/angular/input'
import { description } from '../.storybook/example'
import { HnFieldset } from './fieldset'

const meta: Meta<HnFieldset> = {
  title: 'Components/Fieldset',
  component: HnFieldset,
  subcomponents: { HnLegend, HnHelperText },
  // fieldset.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnField, HnFieldset, HnHelperText, HnInput, HnLabel, HnLegend],
    }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnFieldset>

/** Fields that belong together. The app decides the space between them. */
export const Default: Story = {
  render: () => ({
    template: `<fieldset hnFieldset>
  <legend hnLegend>Home address</legend>
  <div style="display: grid; gap: 1.5rem">
    <hn-field>
      <label hnLabel>Street address</label>
      <input hnInput autocomplete="street-address" />
    </hn-field>
    <hn-field>
      <label hnLabel>City</label>
      <input hnInput autocomplete="address-level2" />
    </hn-field>
  </div>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', {
      name: 'Home address',
    })
    await expect(
      within(group).getByRole('textbox', { name: 'City' }),
    ).toBeVisible()
  },
}

export const Border: Story = {
  render: () => ({
    template: `<fieldset hnFieldset border>
  <legend hnLegend>Home address</legend>
  <hn-field>
    <label hnLabel>Street address</label>
    <input hnInput autocomplete="street-address" />
  </hn-field>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('group')).toHaveStyle({
      borderInlineStartWidth: '2px',
    })
  },
}

/** Helper text directly inside the fieldset describes the whole group. */
export const HelperText: Story = {
  render: () => ({
    template: `<fieldset hnFieldset>
  <legend hnLegend>Home address</legend>
  <hn-helper-text>We send the decision to this address.</hn-helper-text>
  <hn-field>
    <label hnLabel>Street address</label>
    <input hnInput autocomplete="street-address" />
    <hn-helper-text>Include the number of your home.</hn-helper-text>
  </hn-field>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(description(canvas.getByRole('group'))).toBe(
      'We send the decision to this address.',
    )
    await expect(description(canvas.getByRole('textbox'))).toBe(
      'Include the number of your home.',
    )
  },
}

/** The native `disabled` attribute disables every field inside. */
export const Disabled: Story = {
  render: () => ({
    template: `<fieldset hnFieldset disabled>
  <legend hnLegend>Home address</legend>
  <hn-field>
    <label hnLabel>Street address</label>
    <input hnInput value="Main Street 1" />
  </hn-field>
</fieldset>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toBeDisabled()
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <fieldset hnFieldset border>
    <legend hnLegend>عنوان المنزل</legend>
    <hn-field>
      <label hnLabel>المدينة</label>
      <input hnInput />
    </hn-field>
  </fieldset>
</div>`,
  }),
}

/** A long legend wraps. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <fieldset hnFieldset border>
    <legend hnLegend>Address of the association or of the person who represents it</legend>
    <hn-field>
      <label hnLabel>City</label>
      <input hnInput />
    </hn-field>
  </fieldset>
</div>`,
  }),
}
