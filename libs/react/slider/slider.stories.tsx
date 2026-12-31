import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnHelperText, HnLabel } from '@hieno/react/field'
import { description, example } from '../.storybook/example'
import { DistanceField } from './examples/distance-field'
import distanceFieldSource from './examples/distance-field.tsx?raw'
import { HookSlider } from './examples/hook-slider'
import hookSliderSource from './examples/hook-slider.tsx?raw'
import { HnSlider } from '@hieno/react/slider'

const meta: Meta<typeof HnSlider> = {
  title: 'Components/Slider',
  component: HnSlider,
  subcomponents: { HnField, HnLabel, HnHelperText },
  // slider.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnSlider>

const position = (slider: HTMLElement) =>
  slider.style.getPropertyValue('--hn-slider-position')

/** A field. The label shows the value. */
export const Default: Story = {
  ...example(distanceFieldSource),
  render: () => <DistanceField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const slider = canvas.getByRole('slider', { name: 'Distance: 20 km' })
    await expect(description(slider)).toBe('Libraries at most this far away.')
    await expect(slider).toHaveAttribute('max', '50')
    await expect(position(slider)).toBe('0.4')

    await userEvent.tab()
    await expect(slider).toHaveFocus()
    await expect(slider).toHaveStyle({ outlineStyle: 'solid' })
    // A test cannot press the arrow keys of a native slider. A browser test does that.
    await fireEvent.input(slider, { target: { value: '30' } })
    await waitFor(() => expect(slider).toHaveAccessibleName('Distance: 30 km'))
    await expect(slider).toHaveAttribute('aria-valuetext', '30 kilometres')
    await expect(position(slider)).toBe('0.6')
    await fireEvent.input(slider, { target: { value: '20' } })
    slider.blur()
  },
}

/** The same with React Hook Form. */
export const ReactHookForm: Story = {
  ...example(hookSliderSource),
  render: () => <HookSlider />,
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider')
    await waitFor(() => expect(position(slider)).toBe('0.4'))
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnField>
      <HnLabel>Volume</HnLabel>
      <HnSlider defaultValue={40} />
    </HnField>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <HnField>
      <HnLabel>Volume</HnLabel>
      <HnSlider defaultValue={40} />
    </HnField>
  ),
}

export const Disabled: Story = {
  render: () => (
    <HnField>
      <HnLabel>Volume</HnLabel>
      <HnSlider disabled defaultValue={40} />
    </HnField>
  ),
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider')
    await expect(slider).toBeDisabled()
    await userEvent.tab()
    await expect(slider).not.toHaveFocus()
  },
}

/** The smallest value is on the right. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnField>
        <HnLabel>مستوى الصوت</HnLabel>
        <HnSlider defaultValue={20} />
      </HnField>
    </div>
  ),
}
