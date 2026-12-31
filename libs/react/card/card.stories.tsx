import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import {
  HnCard,
  HnCardActions,
  HnCardHeading,
  type HnCardVariant,
} from '@hieno/react/card'

const VARIANTS: HnCardVariant[] = ['plain', 'primary', 'secondary', 'tertiary']

const meta: Meta<typeof HnCard> = {
  title: 'Components/Card',
  component: HnCard,
  subcomponents: { HnCardHeading, HnCardActions },
  // card.mdx is the documentation page.
  tags: ['!autodocs'],
  argTypes: { variant: { control: 'select', options: VARIANTS } },
}

export default meta

type Story = StoryObj<typeof HnCard>

/** Use the controls to try each prop. */
export const Default: Story = {
  args: { variant: 'plain', border: true, raised: false },
  render: (args) => (
    <HnCard {...args} render={<article />} style={{ maxInlineSize: '24rem' }}>
      <HnCardHeading>Library card</HnCardHeading>
      <p>Borrow books, films and tools with one card.</p>
      <HnCardActions>
        <HnButton render={<a href="#apply" />}>Apply for a card</HnButton>
      </HnCardActions>
    </HnCard>
  ),
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole('article')
    await expect(card).toHaveStyle({
      backgroundColor: 'rgb(255, 255, 255)',
      borderTopWidth: '2px',
      paddingLeft: '32px',
    })
    await expect(
      within(card).getByRole('heading', { level: 3, name: 'Library card' }),
    ).toBeVisible()
  },
}

/** Text, links, buttons and focus indicators follow the background. */
export const Variants: Story = {
  args: { variant: undefined },
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
      }}
    >
      {VARIANTS.map((variant) => (
        <HnCard key={variant} variant={variant}>
          <HnCardHeading>{variant}</HnCardHeading>
          <p>
            Read more about <a href="#cards">our cards</a>.
          </p>
          <HnCardActions>
            <HnButton type="button">Apply</HnButton>
          </HnCardActions>
        </HnCard>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [plain, primary] = canvas.getAllByRole('button')
    await expect(plain).toHaveStyle({ backgroundColor: 'rgb(91, 42, 134)' })
    await expect(primary).toHaveStyle({
      backgroundColor: 'rgb(255, 255, 255)',
      color: 'rgb(91, 42, 134)',
    })

    for (let press = 0; press < 4; press++) await userEvent.tab()
    await expect(primary).toHaveFocus()
    await expect(primary).toHaveStyle({ outlineColor: 'rgb(255, 255, 255)' })
  },
}

/** A shadow lifts the card from the page. */
export const Raised: Story = {
  render: () => (
    <div style={{ padding: '1rem' }}>
      <HnCard raised style={{ maxInlineSize: '24rem' }}>
        <HnCardHeading>Library card</HnCardHeading>
        <p>Borrow books, films and tools with one card.</p>
      </HnCard>
    </div>
  ),
}

/** Long texts wrap, also a single long word. */
export const LongTexts: Story = {
  render: () => (
    <HnCard border style={{ inlineSize: '14rem' }}>
      <HnCardHeading>
        Lebensmittelversicherungsgesellschaft and everything about it
      </HnCardHeading>
      <p>Donaudampfschifffahrtsgesellschaftskapitän</p>
    </HnCard>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector('.hn-card')
    await expect(card?.scrollWidth).toBe(card?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <HnCard border style={{ maxInlineSize: '24rem' }}>
        <HnCardHeading>بطاقة المكتبة</HnCardHeading>
        <p>استعر الكتب والأفلام ببطاقة واحدة.</p>
        <HnCardActions>
          <HnButton type="button">تقديم طلب</HnButton>
        </HnCardActions>
      </HnCard>
    </div>
  ),
}
