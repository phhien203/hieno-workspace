import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnScrollArea } from './scroll-area'

const meta: Meta<HnScrollArea> = {
  title: 'Components/Scroll Area',
  component: HnScrollArea,
  // scroll-area.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnScrollArea] })],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnScrollArea>

const paragraphs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

/** People reach it with `Tab`, and scroll it with the arrow keys. */
export const Default: Story = {
  render: () => ({
    props: { paragraphs },
    template: `<hn-scroll-area aria-label="Terms" style="font-family: var(--hn-body-font-family); inline-size: 24rem; max-inline-size: 100%">
  @for (paragraph of paragraphs; track paragraph) {
    <p>{{ paragraph }}. You are responsible for everything that you borrow with your card.</p>
  }
</hn-scroll-area>`,
  }),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region', {
      name: 'Terms',
    })
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
    await userEvent.tab()
    await expect(area).toHaveFocus()
    await expect(area).toHaveStyle({ outlineStyle: 'solid' })
    area.blur()
  },
}

/** Content that fits is not a stop for the keyboard. */
export const Fits: Story = {
  render: () => ({
    template: `<hn-scroll-area aria-label="Terms" style="font-family: var(--hn-body-font-family)"><p>You are responsible for your card.</p></hn-scroll-area>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('region')).toBeNull()
  },
}

/** Wide content scrolls sideways, here from right to left. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <hn-scroll-area aria-label="الأيام" style="font-family: var(--hn-body-font-family); inline-size: 16rem">
    <p style="white-space: nowrap">الاثنين، الثلاثاء، الأربعاء، الخميس، الجمعة، السبت، الأحد، الاثنين، الثلاثاء</p>
  </hn-scroll-area>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region')
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
    await expect(area.scrollWidth).toBeGreaterThan(area.clientWidth)
  },
}

export const Focus: Story = {
  globals: { pseudo: { focusVisible: true } },
  render: () => ({
    props: { paragraphs },
    template: `<div style="padding: 0.5rem">
  <hn-scroll-area aria-label="Terms" style="font-family: var(--hn-body-font-family); --hn-scroll-area-max-size: 8rem">
    @for (paragraph of paragraphs; track paragraph) {
      <p>{{ paragraph }}. You are responsible for your card.</p>
    }
  </hn-scroll-area>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const area = await within(canvasElement).findByRole('region')
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
  },
}
