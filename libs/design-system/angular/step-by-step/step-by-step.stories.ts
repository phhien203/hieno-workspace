import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnStepByStep, HnStepByStepHeading } from './step-by-step'

const meta: Meta<HnStepByStep> = {
  title: 'Components/Step by Step',
  component: HnStepByStep,
  subcomponents: { HnStepByStepHeading },
  // step-by-step.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnStepByStep, HnStepByStepHeading] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnStepByStep>

/** On an `<ol>`, the steps have numbers. */
export const Default: Story = {
  render: () => ({
    template: `<ol hnStepByStep>
  <li>
    <h2 hnStepByStepHeading>Apply</h2>
    <p>Fill in the form. You need the number of your library card.</p>
  </li>
  <li>
    <h2 hnStepByStepHeading>Wait</h2>
    <p>We answer in two weeks.</p>
  </li>
  <li>
    <h2 hnStepByStepHeading>Visit us</h2>
    <p>Bring the letter with you.</p>
  </li>
</ol>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('list')).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
}

/** On a `<ul>`, they do not. */
export const WithoutNumbers: Story = {
  render: () => ({
    template: `<ul hnStepByStep>
  <li>
    <h2 hnStepByStepHeading>Apply</h2>
    <p>Fill in the form. You need the number of your library card.</p>
  </li>
  <li>
    <h2 hnStepByStepHeading>Wait</h2>
    <p>We answer in two weeks.</p>
  </li>
  <li>
    <h2 hnStepByStepHeading>Visit us</h2>
    <p>Bring the letter with you.</p>
  </li>
</ul>`,
  }),
}

/** The native `start` of the list changes the first number. */
export const Start: Story = {
  render: () => ({
    template: `<ol hnStepByStep start="2">
  <li>
    <h2 hnStepByStepHeading>Wait</h2>
    <p>We answer in two weeks.</p>
  </li>
  <li>
    <h2 hnStepByStepHeading>Visit us</h2>
    <p>Bring the letter with you.</p>
  </li>
</ol>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem"><ol hnStepByStep>
  <li>
    <h2 hnStepByStepHeading>Donaudampfschifffahrtsgesellschaftskapitän</h2>
    <p>Fill in the form. You need the number of your library card.</p>
  </li>
  <li>
    <h2 hnStepByStepHeading>Wait</h2>
    <p>We answer in two weeks.</p>
  </li>
</ol></div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('ol')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><ol hnStepByStep>
  <li>
    <h2 hnStepByStepHeading>قدم طلبا</h2>
    <p>املأ النموذج.</p>
  </li>
  <li>
    <h2 hnStepByStepHeading>انتظر</h2>
    <p>نجيب خلال أسبوعين.</p>
  </li>
</ol></div>`,
  }),
}
