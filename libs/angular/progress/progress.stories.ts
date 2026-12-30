import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnProgress } from './progress'

const meta: Meta<HnProgress> = {
  title: 'Components/Progress',
  component: HnProgress,
  // progress.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnProgress] })],
  argTypes: {
    max: { control: 'number' },
    value: { control: 'number' },
  },
}

export default meta

type Story = StoryObj<HnProgress>

/** The `<label>` names the bar. Use the controls to try each input. */
export const Default: Story = {
  args: { max: 100, value: 40 } as never,
  render: (args) => ({
    props: args,
    template: `<div style="display: grid; font-family: var(--hn-body-font-family); gap: 0.5rem">
  <label for="upload">Uploading 4 of 10 files</label>
  <progress hnProgress id="upload" [max]="max" [value]="value"></progress>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', {
      name: 'Uploading 4 of 10 files',
    })
    await expect((bar as HTMLProgressElement).position).toBe(0.4)
    await expect(bar).toHaveStyle({ height: '12px' })
  },
}

export const Values: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1rem">
  <progress hnProgress aria-label="Not started" value="0"></progress>
  <progress hnProgress aria-label="Half" value="50"></progress>
  <progress hnProgress aria-label="Done" value="100"></progress>
</div>`,
  }),
}

/** Without a value, the bar moves. */
export const Unknown: Story = {
  render: () => ({
    template: `<progress hnProgress aria-label="Waiting for the server"></progress>`,
  }),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar')
    await expect(bar).not.toHaveAttribute('value')
    await expect(bar).toHaveStyle({ animationName: 'hn-progress-move' })
  },
}

/** The bar grows from right to left. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="display: grid; font-family: var(--hn-body-font-family); gap: 0.5rem">
  <label for="upload-ar">جارٍ التحميل</label>
  <progress hnProgress id="upload-ar" value="40"></progress>
</div>`,
  }),
}
