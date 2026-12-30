import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { PHOTO } from '../.storybook/photo'
import { HnLinkbox, HnLinkboxHeading, HnLinkboxLink } from './linkbox'

const meta: Meta<HnLinkbox> = {
  title: 'Components/Linkbox',
  component: HnLinkbox,
  subcomponents: { HnLinkboxHeading, HnLinkboxLink },
  // linkbox.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnLinkbox, HnLinkboxHeading, HnLinkboxLink] }),
  ],
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<HnLinkbox>

/** Use the controls to try each input. */
export const Default: Story = {
  args: { size: 'medium', border: true, transparent: false },
  render: (args) => ({
    props: args,
    template: `<div style="max-inline-size: 20rem; padding: 0.5rem">
  <div hnLinkbox [size]="size" [border]="border" [transparent]="transparent">
    <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Music lessons</a></h2>
    <p>Learn an instrument at your own library.</p>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', {
      name: 'Music lessons',
    })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link, '::after').outlineStyle).toBe('solid')
    // The link would load another page in the test.
    const pressed = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', pressed, { once: true })
    await userEvent.keyboard('{Enter}')
    await expect(pressed).toHaveBeenCalledTimes(1)
  },
}

export const Sizes: Story = {
  render: () => ({
    template: `<div style="background: var(--hn-color-surface-muted); display: grid; gap: 1rem; padding: 1rem; max-inline-size: 20rem">
<div hnLinkbox size="small">
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Small</a></h2>
  <p>Learn an instrument at your own library.</p>
</div>
<div hnLinkbox size="medium">
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Medium</a></h2>
  <p>Learn an instrument at your own library.</p>
</div>
<div hnLinkbox size="large">
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Large</a></h2>
  <p>Learn an instrument at your own library.</p>
</div>
</div>`,
  }),
}

export const Transparent: Story = {
  render: () => ({
    template: `<div hnLinkbox transparent>
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Music lessons</a></h2>
  <p>Learn an instrument at your own library.</p>
</div>`,
  }),
}

export const Image: Story = {
  render: () => ({
    props: { photo: PHOTO },
    template: `<div hnLinkbox border style="max-inline-size: 20rem">
  <img alt="" [src]="photo" />
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Music lessons</a></h2>
  <p>Learn an instrument at your own library.</p>
</div>`,
  }),
}

/** A link to another site has another icon. Screen readers also hear about a new tab. */
export const Links: Story = {
  render: () => ({
    template: `<div style="background: var(--hn-color-surface-muted); display: grid; gap: 1rem; padding: 1rem; max-inline-size: 20rem">
<div hnLinkbox border>
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music" external>City of Oulu</a></h2>
  <p>Another site.</p>
</div>
<div hnLinkbox border>
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music" target="_blank">Terms of use</a></h2>
  <p>A new tab.</p>
</div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('link', { name: 'City of Oulu (goes to another site)' }),
    ).toBeVisible()
    await expect(
      canvas.getByRole('link', { name: 'Terms of use (opens in a new tab)' }),
    ).toBeVisible()
  },
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<div style="background: var(--hn-color-surface-muted); display: grid; gap: 1rem; padding: 1rem; max-inline-size: 20rem">
<div hnLinkbox border>
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Music lessons</a></h2>
  <p>Learn an instrument at your own library.</p>
</div>
</div>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div style="background: var(--hn-color-surface-muted); display: grid; gap: 1rem; padding: 1rem; max-inline-size: 20rem">
<div hnLinkbox border>
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Music lessons</a></h2>
  <p>Learn an instrument at your own library.</p>
</div>
</div>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 12rem"><div hnLinkbox border>
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">Donaudampfschifffahrtsgesellschaftskapitän</a></h2>
  <p>Learn an instrument at your own library.</p>
</div></div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('div[style]')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="max-inline-size: 20rem"><div hnLinkbox border>
  <h2 hnLinkboxHeading><a hnLinkboxLink href="#music">دروس الموسيقى</a></h2>
  <p>تعلم العزف في مكتبتك.</p>
</div></div>`,
  }),
}
