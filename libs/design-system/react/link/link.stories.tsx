import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight, Download } from 'lucide-react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnLink } from '@hieno/react/link'

const meta: Meta<typeof HnLink> = {
  title: 'Components/Link',
  component: HnLink,
  // link.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { exclude: ['texts'] } },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    iconStart: { control: false },
    iconEnd: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof HnLink>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: { size: 'medium', external: false, visited: true },
  render: (args) => (
    <HnLink href="#hours" {...args}>
      Opening hours
    </HnLink>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', {
      name: 'Opening hours',
    })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    // The link would load another page in the test.
    const pressed = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', pressed, { once: true })
    await userEvent.keyboard('{Enter}')
    await expect(pressed).toHaveBeenCalledTimes(1)
  },
}

/** Without a size, a link is as large as the text around it. */
export const InText: Story = {
  render: () => (
    <p
      style={{
        fontFamily: 'var(--hn-body-font-family)',
        lineHeight: '1.5',
        maxInlineSize: '30rem',
      }}
    >
      You can keep a book for four weeks.{' '}
      <HnLink href="#renew">Renew your loans</HnLink> before that, or{' '}
      <HnLink href="#return">return them to any library</HnLink> in the city.
    </p>
  ),
}

export const Sizes: Story = {
  render: () => (
    <>
      <p>
        <HnLink size="small" href="#small">
          Small
        </HnLink>
      </p>
      <p>
        <HnLink size="medium" href="#medium">
          Medium
        </HnLink>
      </p>
      <p>
        <HnLink size="large" href="#large">
          Large
        </HnLink>
      </p>
    </>
  ),
}

/** A link to another site has an icon. A link that opens a new tab says so. */
export const External: Story = {
  render: () => (
    <>
      <p>
        <HnLink size="medium" href="https://example.com" external>
          City of Oulu
        </HnLink>
      </p>
      <p>
        <HnLink size="medium" href="#terms" target="_blank">
          Terms of use
        </HnLink>
      </p>
      <p>
        <HnLink
          size="medium"
          href="https://example.com"
          external
          target="_blank"
        >
          City of Turku
        </HnLink>
      </p>
    </>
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

/** `iconStart` and `iconEnd` place a decorative icon. */
export const Icons: Story = {
  render: () => (
    <>
      <p>
        <HnLink size="medium" href="#file" iconStart={<Download />}>
          Download the form
        </HnLink>
      </p>
      <p>
        <HnLink size="medium" href="#next" iconEnd={<ArrowRight />}>
          Read more
        </HnLink>
      </p>
    </>
  ),
}

export const Hover: Story = {
  globals: { pseudo: { hover: true } },
  render: () => (
    <HnLink size="medium" href="#hours">
      Opening hours
    </HnLink>
  ),
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => (
    <div style={{ padding: '0.5rem' }}>
      <HnLink size="medium" href="#hours">
        Opening hours
      </HnLink>
    </div>
  ),
}

export const LongTexts: Story = {
  render: () => (
    <div style={{ inlineSize: '12rem' }}>
      <HnLink size="medium" external href="#long">
        Donaudampfschifffahrtsgesellschaftskapitän and other old words
      </HnLink>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('div[style]')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnLink
        size="medium"
        external
        href="#hours"
        texts={{ external: 'موقع آخر' }}
      >
        ساعات العمل
      </HnLink>
    </div>
  ),
}
