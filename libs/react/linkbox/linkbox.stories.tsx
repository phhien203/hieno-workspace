import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { PHOTO } from '../.storybook/photo'
import {
  HnLinkbox,
  HnLinkboxHeading,
  HnLinkboxLink,
} from '@hieno/react/linkbox'

const meta: Meta<typeof HnLinkbox> = {
  title: 'Components/Linkbox',
  component: HnLinkbox,
  subcomponents: { HnLinkboxHeading, HnLinkboxLink },
  // linkbox.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<typeof HnLinkbox>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: { size: 'medium', border: true, transparent: false },
  render: (args) => (
    <div style={{ maxInlineSize: '20rem', padding: '0.5rem' }}>
      <HnLinkbox {...args}>
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">Music lessons</HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Learn an instrument at your own library.</p>
      </HnLinkbox>
    </div>
  ),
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
  render: () => (
    <div
      style={{
        background: 'var(--hn-color-surface-muted)',
        display: 'grid',
        gap: '1rem',
        padding: '1rem',
        maxInlineSize: '20rem',
      }}
    >
      <HnLinkbox size="small">
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">Small</HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Learn an instrument at your own library.</p>
      </HnLinkbox>
      <HnLinkbox size="medium">
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">Medium</HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Learn an instrument at your own library.</p>
      </HnLinkbox>
      <HnLinkbox size="large">
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">Large</HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Learn an instrument at your own library.</p>
      </HnLinkbox>
    </div>
  ),
}

export const Transparent: Story = {
  render: () => (
    <HnLinkbox transparent>
      <HnLinkboxHeading>
        <HnLinkboxLink href="#music">Music lessons</HnLinkboxLink>
      </HnLinkboxHeading>
      <p>Learn an instrument at your own library.</p>
    </HnLinkbox>
  ),
}

export const Image: Story = {
  render: () => (
    <HnLinkbox border style={{ maxInlineSize: '20rem' }}>
      <img alt="" src={PHOTO} />
      <HnLinkboxHeading>
        <HnLinkboxLink href="#music">Music lessons</HnLinkboxLink>
      </HnLinkboxHeading>
      <p>Learn an instrument at your own library.</p>
    </HnLinkbox>
  ),
}

/** A link to another site has another icon. Screen readers also hear about a new tab. */
export const Links: Story = {
  render: () => (
    <div
      style={{
        background: 'var(--hn-color-surface-muted)',
        display: 'grid',
        gap: '1rem',
        padding: '1rem',
        maxInlineSize: '20rem',
      }}
    >
      <HnLinkbox border>
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music" external>
            City of Oulu
          </HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Another site.</p>
      </HnLinkbox>
      <HnLinkbox border>
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music" target="_blank">
            Terms of use
          </HnLinkboxLink>
        </HnLinkboxHeading>
        <p>A new tab.</p>
      </HnLinkbox>
    </div>
  ),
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
  globals: { pseudo: { hover: true } },
  render: () => (
    <div
      style={{
        background: 'var(--hn-color-surface-muted)',
        display: 'grid',
        gap: '1rem',
        padding: '1rem',
        maxInlineSize: '20rem',
      }}
    >
      <HnLinkbox border>
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">Music lessons</HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Learn an instrument at your own library.</p>
      </HnLinkbox>
    </div>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div
      style={{
        background: 'var(--hn-color-surface-muted)',
        display: 'grid',
        gap: '1rem',
        padding: '1rem',
        maxInlineSize: '20rem',
      }}
    >
      <HnLinkbox border>
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">Music lessons</HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Learn an instrument at your own library.</p>
      </HnLinkbox>
    </div>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '12rem' }}>
      <HnLinkbox border>
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">
            Donaudampfschifffahrtsgesellschaftskapitän
          </HnLinkboxLink>
        </HnLinkboxHeading>
        <p>Learn an instrument at your own library.</p>
      </HnLinkbox>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('div[style]')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ maxInlineSize: '20rem' }}>
      <HnLinkbox border>
        <HnLinkboxHeading>
          <HnLinkboxLink href="#music">دروس الموسيقى</HnLinkboxLink>
        </HnLinkboxHeading>
        <p>تعلم العزف في مكتبتك.</p>
      </HnLinkbox>
    </div>
  ),
}
