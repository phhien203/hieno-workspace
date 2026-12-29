import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnCard, HnCardActions, HnCardHeading } from '@hieno/angular/card'
import { PHOTO } from '../.storybook/photo'
import { HnImageWithCard } from './image-with-card'

const meta: Meta<HnImageWithCard> = {
  title: 'Components/Image with Card',
  component: HnImageWithCard,
  // image-with-card.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnButton,
        HnCard,
        HnCardActions,
        HnCardHeading,
        HnImageWithCard,
      ],
    }),
  ],
  argTypes: {
    layout: {
      control: 'inline-radio',
      options: ['inside', 'overlap', 'split'],
    },
    side: { control: 'inline-radio', options: ['start', 'end'] },
  },
}

export default meta

type Story = StoryObj<HnImageWithCard>

/** Use the controls to try each layout. On a small screen the card is below the image. */
export const Default: Story = {
  args: { layout: 'inside', side: 'start' },
  render: (args) => ({
    props: { ...args, photo: PHOTO },
    template: `<div hnImageWithCard [layout]="layout" [side]="side">
  <img alt="Hills behind the city" [src]="photo" />
  <div hnCard>
    <h2 hnCardHeading>A day in the hills</h2>
    <p>Follow the marked paths from the last tram stop.</p>
  </div>
</div>`,
  }),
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
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnImageWithCard layout="overlap">
  <img alt="Hills behind the city" [src]="photo" />
  <div hnCard variant="secondary">
    <h2 hnCardHeading>A day in the hills</h2>
    <p>Follow the marked paths from the last tram stop.</p>
  </div>
</div>`,
  }),
}

/** The card is next to the image, and as high. */
export const Split: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnImageWithCard layout="split" side="end">
  <img alt="Hills behind the city" [src]="photo" />
  <div hnCard variant="primary">
    <h2 hnCardHeading>A day in the hills</h2>
    <p>Follow the marked paths from the last tram stop.</p>
    <div hnCardActions>
      <a hnButton href="#paths">See the paths</a>
    </div>
  </div>
</div>`,
  }),
}

/** The image grows when the card needs more space. */
export const LongTexts: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnImageWithCard side="end">
  <img alt="Hills behind the city" [src]="photo" />
  <div hnCard>
    <h2 hnCardHeading>A day in the hills with everything that you need to know before you go</h2>
    <p>Follow the marked paths from the last tram stop. The shortest path takes an hour, and the longest one takes a day.</p>
    <p>There are places to make a fire along every path. Bring your own water, because the wells are closed from October to April.</p>
    <p>Dogs are welcome, but keep them on a lead. Take your rubbish with you.</p>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('.hn-image-with-card')
    const card = canvasElement.querySelector('.hn-card')
    await expect(card?.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      (all?.getBoundingClientRect().bottom ?? 0) + 1,
    )
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div dir="rtl" lang="ar">
  <div hnImageWithCard layout="split">
    <img alt="تلال خلف المدينة" [src]="photo" />
    <div hnCard variant="secondary">
      <h2 hnCardHeading>يوم في التلال</h2>
      <p>اتبع المسارات المحددة.</p>
    </div>
  </div>
</div>`,
  }),
}
