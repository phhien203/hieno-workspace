import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import { PHOTO } from '../.storybook/photo'
import {
  HnHero,
  HnHeroText,
  HnHeroTitle,
  type HnHeroLayout,
  type HnHeroVariant,
} from '@hieno/react/hero'

const LAYOUTS: HnHeroLayout[] = [
  'text',
  'image-start',
  'image-end',
  'image-bottom',
  'background',
]
const VARIANTS: HnHeroVariant[] = ['plain', 'primary', 'secondary', 'tertiary']

const meta: Meta<typeof HnHero> = {
  title: 'Components/Hero',
  component: HnHero,
  subcomponents: { HnHeroTitle, HnHeroText },
  // hero.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    layout: { control: 'select', options: LAYOUTS },
    variant: { control: 'select', options: VARIANTS },
  },
}

export default meta

type Story = StoryObj<typeof HnHero>

/** Without an image. Use the controls to try each background. */
export const Text: Story = {
  args: { layout: 'text', variant: 'secondary', centered: false },
  render: (args) => (
    <HnHero {...args}>
      <HnHeroTitle>Welcome to the library</HnHeroTitle>
      <HnHeroText>Books, films and tools for everyone.</HnHeroText>
      <HnButton render={<a href="#card" />}>Apply for a card</HnButton>
    </HnHero>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Welcome to the library' }),
    ).toBeVisible()
    await expect(canvas.getByRole('link')).toHaveStyle({
      backgroundColor: 'rgb(91, 42, 134)',
    })
  },
}

export const Centered: Story = {
  render: () => (
    <HnHero variant="primary" centered>
      <HnHeroTitle>Welcome to the library</HnHeroTitle>
      <HnHeroText>Books, films and tools for everyone.</HnHeroText>
      <HnButton render={<a href="#card" />}>Apply for a card</HnButton>
    </HnHero>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).toHaveStyle({
      backgroundColor: 'rgb(255, 255, 255)',
    })
  },
}

/** The image is next to the text from the desktop breakpoint, and below it before that. */
export const ImageEnd: Story = {
  render: () => (
    <HnHero
      image={<img alt="" src={PHOTO} />}
      information="Photo: A. Photographer"
      layout="image-end"
      variant="secondary"
    >
      <HnHeroTitle>Welcome to the library</HnHeroTitle>
      <HnHeroText>Books, films and tools for everyone.</HnHeroText>
      <HnButton render={<a href="#card" />}>Apply for a card</HnButton>
    </HnHero>
  ),
  play: async ({ canvasElement }) => {
    const isWide = matchMedia('(min-width: 992px)').matches
    const text = canvasElement
      .querySelector('.hn-hero-content')
      ?.getBoundingClientRect()
    const image = canvasElement.querySelector('img')?.getBoundingClientRect()
    if (isWide) {
      await expect(image?.left).toBeGreaterThanOrEqual(text?.right ?? Infinity)
    } else {
      await expect(image?.top).toBeGreaterThanOrEqual(text?.bottom ?? Infinity)
    }
  },
}

export const ImageStart: Story = {
  render: () => (
    <HnHero image={<img alt="" src={PHOTO} />} layout="image-start">
      <HnHeroTitle>Welcome to the library</HnHeroTitle>
      <HnHeroText>Books, films and tools for everyone.</HnHeroText>
    </HnHero>
  ),
}

export const ImageBottom: Story = {
  render: () => (
    <HnHero
      image={<img alt="" src={PHOTO} />}
      layout="image-bottom"
      variant="tertiary"
    >
      <HnHeroTitle>Welcome to the library</HnHeroTitle>
      <HnHeroText>Books, films and tools for everyone.</HnHeroText>
    </HnHero>
  ),
}

/** The text has its own background on the image, so that people can read it. */
export const Background: Story = {
  render: () => (
    <HnHero
      image={<img alt="" src={PHOTO} />}
      layout="background"
      variant="primary"
    >
      <HnHeroTitle>Welcome to the library</HnHeroTitle>
      <HnHeroText>Books, films and tools for everyone.</HnHeroText>
      <HnButton render={<a href="#card" />}>Apply for a card</HnButton>
    </HnHero>
  ),
  play: async ({ canvasElement }) => {
    const background = matchMedia('(min-width: 992px)').matches
      ? canvasElement.querySelector('.hn-hero-content')
      : canvasElement.querySelector('.hn-hero')
    await expect(background).toHaveStyle({
      backgroundColor: 'rgb(91, 42, 134)',
    })
    const { x, y } = canvasElement
      .querySelector('h1')
      ?.getBoundingClientRect() ?? { x: 0, y: 0 }
    await expect(document.elementFromPoint(x + 5, y + 5)?.tagName).toBe('H1')
  },
}

/** Long titles wrap, also a single long word. */
export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem' }}>
      <HnHero variant="tertiary">
        <HnHeroTitle>
          Donaudampfschifffahrtsgesellschaft and other long names
        </HnHeroTitle>
        <HnHeroText>
          Books, films and tools for everyone who lives, works or studies in the
          city.
        </HnHeroText>
      </HnHero>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const text = canvasElement.querySelector('.hn-hero-content')
    await expect(text?.scrollWidth).toBe(text?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnHero
        image={<img alt="" src={PHOTO} />}
        layout="image-end"
        variant="secondary"
      >
        <HnHeroTitle>مرحبا بكم في المكتبة</HnHeroTitle>
        <HnHeroText>كتب وأفلام وأدوات للجميع.</HnHeroText>
      </HnHero>
    </div>
  ),
}
