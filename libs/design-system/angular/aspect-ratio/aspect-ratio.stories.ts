import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect } from 'storybook/test'
import { PHOTO } from '../.storybook/photo'
import { HnAspectRatio } from './aspect-ratio'

const meta: Meta<HnAspectRatio> = {
  title: 'Components/Aspect Ratio',
  component: HnAspectRatio,
  // aspect-ratio.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnAspectRatio] })],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnAspectRatio>

const ratioOf = (element: Element | null) => {
  const box = element?.getBoundingClientRect()
  return (box?.width ?? 0) / (box?.height ?? 1)
}

/** Without a value, the ratio is 16 / 9, as in most videos. */
export const Default: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div style="max-inline-size: 24rem">
  <div hnAspectRatio>
    <img alt="Hills by a lake" [src]="photo">
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      ratioOf(canvasElement.querySelector('.hn-aspect-ratio')),
    ).toBeCloseTo(16 / 9, 1)
    await expect(ratioOf(canvasElement.querySelector('img'))).toBeCloseTo(
      16 / 9,
      1,
    )
  },
}

/** The ratio is a number, or the width and height as in CSS. */
export const Ratios: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div style="align-items: start; display: grid; gap: 1rem; grid-template-columns: repeat(3, 1fr)">
  <div [hnAspectRatio]="1"><img alt="" [src]="photo"></div>
  <div hnAspectRatio="4 / 3"><img alt="" [src]="photo"></div>
  <div hnAspectRatio="3 / 4"><img alt="" [src]="photo"></div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const areas = canvasElement.querySelectorAll('.hn-aspect-ratio')
    for (const [index, ratio] of [1, 4 / 3, 3 / 4].entries()) {
      await expect(ratioOf(areas[index] ?? null)).toBeCloseTo(ratio, 1)
    }
  },
}

/** With `contain`, all of the image is visible. */
export const Contain: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div style="background: var(--hn-color-surface-muted); max-inline-size: 16rem">
  <div hnAspectRatio="1" fit="contain">
    <img alt="Hills by a lake" [src]="photo">
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('img')).toHaveStyle({
      objectFit: 'contain',
    })
  },
}

/** A `<picture>`, `<video>` or `<iframe>` fills the area too. */
export const OtherElements: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div style="display: grid; gap: 1rem; grid-template-columns: repeat(2, 1fr)">
  <div hnAspectRatio>
    <picture><img alt="Hills by a lake" [src]="photo"></picture>
  </div>
  <div hnAspectRatio>
    <div style="align-items: center; background: var(--hn-color-action-subtle); display: flex; font-family: var(--hn-body-font-family); justify-content: center">Map</div>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const element of canvasElement.querySelectorAll(
      'img, .hn-aspect-ratio > div',
    )) {
      await expect(ratioOf(element)).toBeCloseTo(16 / 9, 1)
    }
  },
}
