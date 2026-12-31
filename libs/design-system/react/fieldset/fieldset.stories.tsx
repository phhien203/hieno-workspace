import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnField, HnHelperText, HnLabel, HnLegend } from '@hieno/react/field'
import { HnInput } from '@hieno/react/input'
import { description } from '../.storybook/example'
import { HnFieldset } from '@hieno/react/fieldset'

const meta: Meta<typeof HnFieldset> = {
  title: 'Components/Fieldset',
  component: HnFieldset,
  subcomponents: { HnLegend, HnHelperText },
  // fieldset.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnFieldset>

/** Fields that belong together. The app decides the space between them. */
export const Default: Story = {
  render: () => (
    <HnFieldset>
      <HnLegend>Home address</HnLegend>
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <HnField>
          <HnLabel>Street address</HnLabel>
          <HnInput autoComplete="street-address" />
        </HnField>
        <HnField>
          <HnLabel>City</HnLabel>
          <HnInput autoComplete="address-level2" />
        </HnField>
      </div>
    </HnFieldset>
  ),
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
  render: () => (
    <HnFieldset border>
      <HnLegend>Home address</HnLegend>
      <HnField>
        <HnLabel>Street address</HnLabel>
        <HnInput autoComplete="street-address" />
      </HnField>
    </HnFieldset>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('group')).toHaveStyle({
      borderInlineStartWidth: '2px',
    })
  },
}

/** Helper text directly inside the fieldset describes the whole group. */
export const HelperText: Story = {
  render: () => (
    <HnFieldset>
      <HnLegend>Home address</HnLegend>
      <HnHelperText>We send the decision to this address.</HnHelperText>
      <HnField>
        <HnLabel>Street address</HnLabel>
        <HnInput autoComplete="street-address" />
        <HnHelperText>Include the number of your home.</HnHelperText>
      </HnField>
    </HnFieldset>
  ),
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
  render: () => (
    <HnFieldset disabled>
      <HnLegend>Home address</HnLegend>
      <HnField>
        <HnLabel>Street address</HnLabel>
        <HnInput defaultValue="Main Street 1" />
      </HnField>
    </HnFieldset>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toBeDisabled()
    await userEvent.tab()
    await expect(canvasElement).not.toContainElement(
      document.activeElement as HTMLElement,
    )
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnFieldset border>
        <HnLegend>عنوان المنزل</HnLegend>
        <HnField>
          <HnLabel>المدينة</HnLabel>
          <HnInput />
        </HnField>
      </HnFieldset>
    </div>
  ),
}

/** A long legend wraps. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnFieldset border>
        <HnLegend>
          Address of the association or of the person who represents it
        </HnLegend>
        <HnField>
          <HnLabel>City</HnLabel>
          <HnInput />
        </HnField>
      </HnFieldset>
    </div>
  ),
}
