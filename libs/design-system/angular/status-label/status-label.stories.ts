import { NgIcon, provideIcons } from '@ng-icons/core'
import {
  lucideCircleAlert,
  lucideCircleCheck,
  lucideInfo,
  lucideTriangleAlert,
} from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnStatusLabel } from './status-label'

const meta: Meta<HnStatusLabel> = {
  title: 'Components/Status Label',
  component: HnStatusLabel,
  // status-label.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnStatusLabel] })],
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'info', 'success', 'alert', 'error'],
    },
  },
}

export default meta

type Story = StoryObj<HnStatusLabel>

/** Use the controls to try each variant. */
export const Default: Story = {
  args: { variant: 'neutral' },
  render: (args) => ({
    props: args,
    template: `<span hnStatusLabel [variant]="variant">Draft</span>`,
  }),
  play: async ({ canvasElement }) => {
    const text = within(canvasElement).getByText('Draft')
    await expect(text.closest('.hn-status-label')).toHaveStyle({
      backgroundColor: 'rgb(230, 230, 230)',
      minHeight: '32px',
    })
  },
}

export const Variants: Story = {
  render: () => ({
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <span hnStatusLabel>Draft</span>
  <span hnStatusLabel variant="info">Received</span>
  <span hnStatusLabel variant="success">Approved</span>
  <span hnStatusLabel variant="alert">Needs an answer</span>
  <span hnStatusLabel variant="error">Rejected</span>
</div>`,
  }),
}

/** `hnIconStart` places a decorative icon before the text. */
export const Icons: Story = {
  decorators: [
    moduleMetadata({
      imports: [NgIcon],
      providers: [
        provideIcons({
          lucideCircleAlert,
          lucideCircleCheck,
          lucideInfo,
          lucideTriangleAlert,
        }),
      ],
    }),
  ],
  render: () => ({
    template: `<div style="display: flex; flex-wrap: wrap; gap: 1rem">
  <span hnStatusLabel variant="info"><ng-icon hnIconStart name="lucideInfo" />Received</span>
  <span hnStatusLabel variant="success"><ng-icon hnIconStart name="lucideCircleCheck" />Approved</span>
  <span hnStatusLabel variant="alert"><ng-icon hnIconStart name="lucideCircleAlert" />Needs an answer</span>
  <span hnStatusLabel variant="error"><ng-icon hnIconStart name="lucideTriangleAlert" />Rejected</span>
</div>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 10rem">
  <span hnStatusLabel variant="info">Waiting for the other authority</span>
</div>`,
  }),
}

export const RightToLeft: Story = {
  decorators: [
    moduleMetadata({
      imports: [NgIcon],
      providers: [provideIcons({ lucideCircleCheck })],
    }),
  ],
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <span hnStatusLabel variant="success"><ng-icon hnIconStart name="lucideCircleCheck" />تمت الموافقة</span>
</div>`,
  }),
}
