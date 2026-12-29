import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { PHOTO } from '../.storybook/photo'
import {
  HnHero,
  HnHeroImage,
  HnHeroInformation,
  type HnHeroLayout,
  HnHeroText,
  HnHeroTitle,
  type HnHeroVariant,
} from './hero'

const LAYOUTS: HnHeroLayout[] = [
  'text',
  'image-start',
  'image-end',
  'image-bottom',
  'background',
]
const VARIANTS: HnHeroVariant[] = ['plain', 'primary', 'secondary', 'tertiary']

const meta: Meta<HnHero> = {
  title: 'Components/Hero',
  component: HnHero,
  subcomponents: { HnHeroTitle, HnHeroText, HnHeroImage, HnHeroInformation },
  // hero.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        HnButton,
        HnHero,
        HnHeroImage,
        HnHeroInformation,
        HnHeroText,
        HnHeroTitle,
      ],
    }),
  ],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    layout: { control: 'select', options: LAYOUTS },
    variant: { control: 'select', options: VARIANTS },
  },
}

export default meta

type Story = StoryObj<HnHero>

/** Without an image. Use the controls to try each background. */
export const Text: Story = {
  args: { layout: 'text', variant: 'secondary', centered: false },
  render: (args) => ({
    props: args,
    template: `<div hnHero [layout]="layout" [variant]="variant" [centered]="centered">
  <h1 hnHeroTitle>Welcome to the library</h1>
  <p hnHeroText>Books, films and tools for everyone.</p>
  <a hnButton href="#card">Apply for a card</a>
</div>`,
  }),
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
  render: () => ({
    template: `<div hnHero variant="primary" centered>
  <h1 hnHeroTitle>Welcome to the library</h1>
  <p hnHeroText>Books, films and tools for everyone.</p>
  <a hnButton href="#card">Apply for a card</a>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).toHaveStyle({
      backgroundColor: 'rgb(255, 255, 255)',
    })
  },
}

/** The image is next to the text from the desktop breakpoint, and below it before that. */
export const ImageEnd: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnHero layout="image-end" variant="secondary">
  <img hnHeroImage alt="" [src]="photo" />
  <h1 hnHeroTitle>Welcome to the library</h1>
  <p hnHeroText>Books, films and tools for everyone.</p>
  <a hnButton href="#card">Apply for a card</a>
  <p hnHeroInformation>Photo: A. Photographer</p>
</div>`,
  }),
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
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnHero layout="image-start">
  <img hnHeroImage alt="" [src]="photo" />
  <h1 hnHeroTitle>Welcome to the library</h1>
  <p hnHeroText>Books, films and tools for everyone.</p>
</div>`,
  }),
}

export const ImageBottom: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnHero layout="image-bottom" variant="tertiary">
  <img hnHeroImage alt="" [src]="photo" />
  <h1 hnHeroTitle>Welcome to the library</h1>
  <p hnHeroText>Books, films and tools for everyone.</p>
</div>`,
  }),
}

/** The text has its own background on the image, so that people can read it. */
export const Background: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnHero layout="background" variant="primary">
  <img hnHeroImage alt="" [src]="photo" />
  <h1 hnHeroTitle>Welcome to the library</h1>
  <p hnHeroText>Books, films and tools for everyone.</p>
  <a hnButton href="#card">Apply for a card</a>
</div>`,
  }),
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
  render: () => ({
    template: `<div style="inline-size: 20rem">
  <div hnHero variant="tertiary">
    <h1 hnHeroTitle>Donaudampfschifffahrtsgesellschaft and other long names</h1>
    <p hnHeroText>Books, films and tools for everyone who lives, works or studies in the city.</p>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const text = canvasElement.querySelector('.hn-hero-content')
    await expect(text?.scrollWidth).toBe(text?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div dir="rtl" lang="ar">
  <div hnHero layout="image-end" variant="secondary">
    <img hnHeroImage alt="" [src]="photo" />
    <h1 hnHeroTitle>مرحبا بكم في المكتبة</h1>
    <p hnHeroText>كتب وأفلام وأدوات للجميع.</p>
  </div>
</div>`,
  }),
}
