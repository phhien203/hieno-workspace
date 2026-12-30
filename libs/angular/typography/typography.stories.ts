import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnItem, HnItemGroup, HnItemHeading } from '@hieno/angular/item'
import { HnHeading, HnProse, HnText } from './typography'

const meta: Meta<HnHeading> = {
  title: 'Components/Typography',
  component: HnHeading,
  subcomponents: { HnText, HnProse },
  // typography.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnHeading, HnProse, HnText] })],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnHeading>

/** The size of a heading follows its element. */
export const Headings: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1rem">
  <h1 hnHeading>Page title</h1>
  <h2 hnHeading>Section</h2>
  <h3 hnHeading>Subsection</h3>
  <h4 hnHeading>Smaller part</h4>
  <h5 hnHeading>Smallest part</h5>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const sizes = [48, 32, 24, 20, 18]
    for (const [index, size] of sizes.entries()) {
      await expect(
        within(canvasElement).getByRole('heading', { level: index + 1 }),
      ).toHaveStyle({ fontSize: `${size}px`, marginTop: '0px' })
    }
  },
}

/** `size` changes how a heading looks, not its level. */
export const HeadingSizes: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1rem">
  <h2 hnHeading size="xl">Extra large</h2>
  <h2 hnHeading size="l">Large</h2>
  <h2 hnHeading size="m">Medium</h2>
  <h2 hnHeading size="s">Small</h2>
  <h2 hnHeading size="xs">Extra small</h2>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const headings = within(canvasElement).getAllByRole('heading', { level: 2 })
    await expect(headings).toHaveLength(5)
    await expect(headings[0]).toHaveStyle({ fontSize: '48px' })
    await expect(headings[4]).toHaveStyle({ fontSize: '18px' })
  },
}

export const Texts: Story = {
  render: () => ({
    template: `<div style="display: grid; gap: 1rem">
  <p hnText size="large">Borrow books, films and tools with one card.</p>
  <p hnText>The card is free for everyone who lives in the city.</p>
  <p hnText muted>You need an identity card.</p>
  <p hnText size="small" muted>Updated on 30 December 2026</p>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const [large, medium, muted] = canvasElement.querySelectorAll('p')
    await expect(large).toHaveStyle({ fontSize: '18px' })
    await expect(medium).toHaveStyle({ color: 'rgb(26, 26, 26)' })
    await expect(muted).toHaveStyle({ color: 'rgb(89, 89, 89)' })
  },
}

/** `hnProse` styles the native elements of a longer text, such as one from a CMS. */
export const Prose: Story = {
  render: () => ({
    template: `<article hnProse>
  <h1>Library rules</h1>
  <p>The library is for everyone. <a href="#card">Get a card</a> to borrow books, <strong>also as a visitor</strong>.</p>
  <h2>Loans</h2>
  <ul>
    <li>Four weeks for books</li>
    <li>Two weeks for films
      <ul><li>One week for new films</li></ul>
    </li>
  </ul>
  <h3>Renew a loan</h3>
  <ol>
    <li>Sign in with the number of your card.</li>
    <li>Choose <code>Renew</code>.</li>
  </ol>
  <blockquote><p>A library is a place where people meet.</p></blockquote>
  <hr>
  <p>Ask our staff when you need help.</p>
</article>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveStyle({
      fontSize: '48px',
      marginTop: '0px',
    })
    await expect(
      canvas.getByRole('heading', { name: 'Renew a loan' }),
    ).toHaveStyle({ fontSize: '24px', marginTop: '24px' })

    const link = canvas.getByRole('link', { name: 'Get a card' })
    await expect(link).toHaveStyle({ color: 'rgb(91, 42, 134)' })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    link.blur()
  },
}

/** Long words wrap. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div style="inline-size: 16rem">
  <h2 hnHeading>Lebensmittelversicherungsgesellschaft</h2>
  <p hnText>Donaudampfschifffahrtsgesellschaftskapitän and everything about the work</p>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('div > div') ?? canvasElement
    await expect(box.scrollWidth).toBe(box.clientWidth)
  },
}

/** Lists and quotes change sides. */
export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnProse>
    <h2>قواعد المكتبة</h2>
    <ul>
      <li>أربعة أسابيع للكتب</li>
      <li>أسبوعان للأفلام</li>
    </ul>
    <blockquote><p>المكتبة مكان للجميع.</p></blockquote>
  </div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('blockquote')).toHaveStyle({
      borderRightWidth: '8px',
      borderLeftWidth: '0px',
    })
  },
}

export const LinkHover: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => ({
    template: `<div hnProse><p>The library is for everyone. <a href="#card">Get a card</a> to borrow books.</p></div>`,
  }),
}

export const LinkFocus: Story = {
  parameters: { pseudo: { focusVisible: true } },
  render: () => ({
    template: `<div hnProse><p>The library is for everyone. <a href="#card">Get a card</a> to borrow books.</p></div>`,
  }),
}

/** Other components keep their own styles inside a longer text. */
export const ProseWithComponents: Story = {
  decorators: [
    moduleMetadata({
      imports: [HnItem, HnItemGroup, HnItemHeading],
    }),
  ],
  render: () => ({
    template: `<div hnProse>
  <p>These services are free.</p>
  <ul hnItemGroup aria-label="Services">
    <li><a hnItem href="#rooms"><span hnItemHeading>Book a room</span></a></li>
    <li><a hnItem href="#tools"><span hnItemHeading>Borrow tools</span></a></li>
  </ul>
  <pre>pnpm --filter @hieno/angular exec playwright install --with-deps --only-shell chromium</pre>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const [, second] = within(canvasElement).getAllByRole('listitem')
    await expect(second).toHaveStyle({ marginTop: '0px' })
    const pre = canvasElement.querySelector('pre')
    await expect(pre?.scrollWidth).toBe(pre?.clientWidth)
  },
}
