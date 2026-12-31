import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test'
import { HnField, HnHelperText, HnLabel } from '@hieno/angular/field'
import { description, example } from '../.storybook/example'
import { DistanceField } from './examples/distance-field'
import distanceFieldSource from './examples/distance-field.ts?raw'
import { ReactiveSlider } from './examples/reactive-slider'
import reactiveSliderSource from './examples/reactive-slider.ts?raw'
import { HnSlider } from './slider'

const meta: Meta<HnSlider> = {
  title: 'Components/Slider',
  component: HnSlider,
  subcomponents: { HnField, HnLabel, HnHelperText },
  // slider.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnField, HnHelperText, HnLabel, HnSlider] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnSlider>

const position = (slider: HTMLElement) =>
  slider.style.getPropertyValue('--hn-slider-position')

/** A field with Signal Forms. The label shows the value. */
export const Default: Story = {
  ...example(DistanceField, distanceFieldSource),
  render: () => ({ template: `<app-distance-field />` }),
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

/** The same with Reactive Forms. */
export const ReactiveForms: Story = {
  ...example(ReactiveSlider, reactiveSliderSource),
  render: () => ({ template: `<app-reactive-slider />` }),
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider')
    await waitFor(() => expect(position(slider)).toBe('0.4'))
  },
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => ({
    template: `<hn-field><label hnLabel>Volume</label><input type="range" hnSlider value="40" /></hn-field>`,
  }),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<hn-field><label hnLabel>Volume</label><input type="range" hnSlider value="40" /></hn-field>`,
  }),
}

/** With Signal Forms, use the `disabled()` rule. */
export const Disabled: Story = {
  render: () => ({
    template: `<hn-field><label hnLabel>Volume</label><input type="range" hnSlider disabled value="40" /></hn-field>`,
  }),
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider')
    await expect(slider).toBeDisabled()
    await userEvent.tab()
    await expect(slider).not.toHaveFocus()
  },
}

/** The smallest value is on the right. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-field><label hnLabel>مستوى الصوت</label><input type="range" hnSlider value="20" /></hn-field>
</div>`,
  }),
}
