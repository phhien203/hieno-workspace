import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { PHOTO } from '../.storybook/photo'
import { HnAspectRatio } from '@hieno/react/aspect-ratio'

const meta: Meta<typeof HnAspectRatio> = {
  title: 'Components/Aspect Ratio',
  component: HnAspectRatio,
  // aspect-ratio.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnAspectRatio>

const ratioOf = (element: Element | null) => {
  const box = element?.getBoundingClientRect()
  return (box?.width ?? 0) / (box?.height ?? 1)
}

/** Without a value, the ratio is 16 / 9, as in most videos. */
export const Default: Story = {
  render: () => (
    <div style={{ maxInlineSize: '24rem' }}>
      <HnAspectRatio>
        <img alt="Hills by a lake" src={PHOTO} />
      </HnAspectRatio>
    </div>
  ),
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
  render: () => (
    <div
      style={{
        alignItems: 'start',
        display: 'grid',
        gap: '1rem',
        gridTemplateColumns: 'repeat(3, 1fr)',
      }}
    >
      <HnAspectRatio ratio={1}>
        <img alt="" src={PHOTO} />
      </HnAspectRatio>
      <HnAspectRatio ratio="4 / 3">
        <img alt="" src={PHOTO} />
      </HnAspectRatio>
      <HnAspectRatio ratio="3 / 4">
        <img alt="" src={PHOTO} />
      </HnAspectRatio>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const areas = canvasElement.querySelectorAll('.hn-aspect-ratio')
    for (const [index, ratio] of [1, 4 / 3, 3 / 4].entries()) {
      await expect(ratioOf(areas[index] ?? null)).toBeCloseTo(ratio, 1)
    }
  },
}

/** With `contain`, all of the image is visible. */
export const Contain: Story = {
  render: () => (
    <div
      style={{
        background: 'var(--hn-color-surface-muted)',
        maxInlineSize: '16rem',
      }}
    >
      <HnAspectRatio ratio="1" fit="contain">
        <img alt="Hills by a lake" src={PHOTO} />
      </HnAspectRatio>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('img')).toHaveStyle({
      objectFit: 'contain',
    })
  },
}

/** A `<picture>`, `<video>` or `<iframe>` fills the area too. */
export const OtherElements: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        gridTemplateColumns: 'repeat(2, 1fr)',
      }}
    >
      <HnAspectRatio>
        <picture>
          <img alt="Hills by a lake" src={PHOTO} />
        </picture>
      </HnAspectRatio>
      <HnAspectRatio>
        <div
          style={{
            alignItems: 'center',
            background: 'var(--hn-color-action-subtle)',
            display: 'flex',
            fontFamily: 'var(--hn-body-font-family)',
            justifyContent: 'center',
          }}
        >
          Map
        </div>
      </HnAspectRatio>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const element of canvasElement.querySelectorAll(
      'img, .hn-aspect-ratio > div',
    )) {
      await expect(ratioOf(element)).toBeCloseTo(16 / 9, 1)
    }
  },
}
