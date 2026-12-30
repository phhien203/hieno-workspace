import { NgIcon, provideIcons } from '@ng-icons/core'
import { lucideArrowRight, lucideDownload } from '@ng-icons/lucide'
import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HnLink } from './link'

const meta: Meta<HnLink> = {
  title: 'Components/Link',
  component: HnLink,
  // link.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnLink, NgIcon],
      providers: [provideIcons({ lucideArrowRight, lucideDownload })],
    }),
  ],
  parameters: { controls: { exclude: ['texts'] } },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
}

export default meta

type Story = StoryObj<HnLink>

/** Use the controls to try each input. */
export const Default: Story = {
  args: { size: 'medium', external: false, visited: true },
  render: (args) => ({
    props: args,
    template: `<a hnLink href="#hours" [external]="external" [size]="size" [visited]="visited">Opening hours</a>`,
  }),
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
  render: () => ({
    template: `<p style="font-family: var(--hn-body-font-family); line-height: 1.5; max-inline-size: 30rem">You can keep a book for four weeks. <a hnLink href="#renew">Renew your loans</a> before that, or <a hnLink href="#return">return them to any library</a> in the city.</p>`,
  }),
}

export const Sizes: Story = {
  render: () => ({
    template: `<p><a hnLink size="small" href="#small">Small</a></p>
<p><a hnLink size="medium" href="#medium">Medium</a></p>
<p><a hnLink size="large" href="#large">Large</a></p>`,
  }),
}

/** A link to another site has an icon. A link that opens a new tab says so. */
export const External: Story = {
  render: () => ({
    template: `<p><a hnLink size="medium" href="https://example.com" external>City of Oulu</a></p>
<p><a hnLink size="medium" href="#terms" target="_blank">Terms of use</a></p>
<p><a hnLink size="medium" href="https://example.com" external target="_blank">City of Turku</a></p>`,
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

/** `hnIconStart` and `hnIconEnd` place a decorative icon. */
export const Icons: Story = {
  render: () => ({
    template: `<p><a hnLink size="medium" href="#file"><ng-icon hnIconStart name="lucideDownload" />Download the form</a></p>
<p><a hnLink size="medium" href="#next">Read more<ng-icon hnIconEnd name="lucideArrowRight" /></a></p>`,
  }),
}

export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<a hnLink size="medium" href="#hours">Opening hours</a>`,
  }),
}

export const Focus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div style="padding: 0.5rem"><a hnLink size="medium" href="#hours">Opening hours</a></div>`,
  }),
}

export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 12rem"><a hnLink size="medium" external href="#long">Donaudampfschifffahrtsgesellschaftskapitän and other old words</a></div>`,
  }),
  play: async ({ canvasElement }) => {
    const all = canvasElement.querySelector('div[style]')
    await expect(all?.scrollWidth).toBe(all?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar"><a hnLink size="medium" external href="#hours" [texts]="{ external: 'موقع آخر' }">ساعات العمل</a></div>`,
  }),
}
