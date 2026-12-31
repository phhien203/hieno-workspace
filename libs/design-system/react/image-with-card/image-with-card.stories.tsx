import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { HnCard, HnCardActions, HnCardHeading } from '@hieno/react/card'
import { PHOTO } from '../.storybook/photo'
import { HnImageWithCard } from '@hieno/react/image-with-card'

const meta: Meta<typeof HnImageWithCard> = {
  title: 'Components/Image with Card',
  component: HnImageWithCard,
  // image-with-card.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    layout: {
      control: 'inline-radio',
      options: ['inside', 'overlap', 'split'],
    },
    side: { control: 'inline-radio', options: ['start', 'end'] },
  },
}

export default meta

type Story = StoryObj<typeof HnImageWithCard>

/** Use the controls to try each layout. */
export const Default: Story = {
  args: { layout: 'inside', side: 'start' },
  render: (args) => (
    <HnImageWithCard {...args}>
      <img alt="Hills behind the city" src={PHOTO} />
      <HnCard>
        <HnCardHeading render={<h2 />}>A day in the hills</HnCardHeading>
        <p>Follow the marked paths from the last tram stop.</p>
      </HnCard>
    </HnImageWithCard>
  ),
  play: async ({ canvasElement }) => {
    const image = within(canvasElement).getByRole('img', {
      name: 'Hills behind the city',
    })
    const card = canvasElement.querySelector('.hn-card')
    const a = image.getBoundingClientRect()
    const b = card?.getBoundingClientRect()
    await expect(b?.top).toBeGreaterThan(a.top)
    await expect(b?.top).toBeLessThan(a.bottom)
  },
}

/** The card covers the edge of the image. */
export const Overlap: Story = {
  render: () => (
    <HnImageWithCard layout="overlap">
      <img alt="Hills behind the city" src={PHOTO} />
      <HnCard variant="secondary">
        <HnCardHeading render={<h2 />}>A day in the hills</HnCardHeading>
        <p>Follow the marked paths from the last tram stop.</p>
      </HnCard>
    </HnImageWithCard>
  ),
}

/** The card is next to the image, and as high. */
export const Split: Story = {
  render: () => (
    <HnImageWithCard layout="split" side="end">
      <img alt="Hills behind the city" src={PHOTO} />
      <HnCard variant="primary">
        <HnCardHeading render={<h2 />}>A day in the hills</HnCardHeading>
        <p>Follow the marked paths from the last tram stop.</p>
        <HnCardActions>
          <HnButton render={<a href="#paths" />}>See the paths</HnButton>
        </HnCardActions>
      </HnCard>
    </HnImageWithCard>
  ),
}

/** The image grows when the card needs more space. */
export const LongTexts: Story = {
  render: () => (
    <HnImageWithCard side="end">
      <img alt="Hills behind the city" src={PHOTO} />
      <HnCard>
        <HnCardHeading render={<h2 />}>
          A day in the hills with everything that you need to know before you go
        </HnCardHeading>
        <p>
          Follow the marked paths from the last tram stop. The shortest path
          takes an hour, and the longest one takes a day.
        </p>
        <p>
          There are places to make a fire along every path. Bring your own
          water, because the wells are closed from October to April.
        </p>
        <p>
          Dogs are welcome, but keep them on a lead. Take your rubbish with you.
        </p>
      </HnCard>
    </HnImageWithCard>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-image-with-card')
    const card = canvasElement.querySelector('.hn-card')
    await expect(card?.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      (all?.getBoundingClientRect().bottom ?? 0) + 1,
    )
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnImageWithCard layout="split">
        <img alt="تلال خلف المدينة" src={PHOTO} />
        <HnCard variant="secondary">
          <HnCardHeading render={<h2 />}>يوم في التلال</HnCardHeading>
          <p>اتبع المسارات المحددة.</p>
        </HnCard>
      </HnImageWithCard>
    </div>
  ),
}
