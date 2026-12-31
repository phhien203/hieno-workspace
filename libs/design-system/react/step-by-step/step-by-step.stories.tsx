import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { HnStepByStep, HnStepByStepHeading } from '@hieno/react/step-by-step'

const meta: Meta<typeof HnStepByStep> = {
  title: 'Components/Step by Step',
  component: HnStepByStep,
  subcomponents: { HnStepByStepHeading },
  // step-by-step.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnStepByStep>

/** On an `<ol>`, the steps have numbers. */
export const Default: Story = {
  render: () => (
    <HnStepByStep>
      <li>
        <HnStepByStepHeading>Apply</HnStepByStepHeading>
        <p>Fill in the form. You need the number of your library card.</p>
      </li>
      <li>
        <HnStepByStepHeading>Wait</HnStepByStepHeading>
        <p>We answer in two weeks.</p>
      </li>
      <li>
        <HnStepByStepHeading>Visit us</HnStepByStepHeading>
        <p>Bring the letter with you.</p>
      </li>
    </HnStepByStep>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('list')).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
}

/** On a `<ul>`, they do not. */
export const WithoutNumbers: Story = {
  render: () => (
    <HnStepByStep render={<ul />}>
      <li>
        <HnStepByStepHeading>Apply</HnStepByStepHeading>
        <p>Fill in the form. You need the number of your library card.</p>
      </li>
      <li>
        <HnStepByStepHeading>Wait</HnStepByStepHeading>
        <p>We answer in two weeks.</p>
      </li>
      <li>
        <HnStepByStepHeading>Visit us</HnStepByStepHeading>
        <p>Bring the letter with you.</p>
      </li>
    </HnStepByStep>
  ),
}

/** The native `start` of the list changes the first number. */
export const Start: Story = {
  render: () => (
    <HnStepByStep start={2}>
      <li>
        <HnStepByStepHeading>Wait</HnStepByStepHeading>
        <p>We answer in two weeks.</p>
      </li>
      <li>
        <HnStepByStepHeading>Visit us</HnStepByStepHeading>
        <p>Bring the letter with you.</p>
      </li>
    </HnStepByStep>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '16rem' }}>
      <HnStepByStep>
        <li>
          <HnStepByStepHeading>
            Donaudampfschifffahrtsgesellschaftskapitän
          </HnStepByStepHeading>
          <p>Fill in the form. You need the number of your library card.</p>
        </li>
        <li>
          <HnStepByStepHeading>Wait</HnStepByStepHeading>
          <p>We answer in two weeks.</p>
        </li>
      </HnStepByStep>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('ol')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnStepByStep>
        <li>
          <HnStepByStepHeading>قدم طلبا</HnStepByStepHeading>
          <p>املأ النموذج.</p>
        </li>
        <li>
          <HnStepByStepHeading>انتظر</HnStepByStepHeading>
          <p>نجيب خلال أسبوعين.</p>
        </li>
      </HnStepByStep>
    </div>
  ),
}
