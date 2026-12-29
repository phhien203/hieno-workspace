import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import {
  HnCard,
  HnCardActions,
  HnCardHeading,
  type HnCardVariant,
} from './card'

const VARIANTS: HnCardVariant[] = ['plain', 'primary', 'secondary', 'tertiary']

const meta: Meta<HnCard> = {
  title: 'Components/Card',
  component: HnCard,
  subcomponents: { HnCardHeading, HnCardActions },
  // card.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({
      imports: [HnButton, HnCard, HnCardActions, HnCardHeading],
    }),
  ],
  argTypes: { variant: { control: 'select', options: VARIANTS } },
}

export default meta

type Story = StoryObj<HnCard>

/** Use the controls to try each input. */
export const Default: Story = {
  args: { variant: 'plain', border: true, raised: false },
  render: (args) => ({
    props: args,
    template: `<article hnCard [variant]="variant" [border]="border" [raised]="raised" style="max-inline-size: 24rem">
  <h3 hnCardHeading>Library card</h3>
  <p>Borrow books, films and tools with one card.</p>
  <div hnCardActions>
    <a hnButton href="#apply">Apply for a card</a>
  </div>
</article>`,
  }),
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
  render: () => ({
    props: { variants: VARIANTS },
    template: `<div style="display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))">
  @for (variant of variants; track variant) {
    <div hnCard [variant]="variant">
      <h3 hnCardHeading>{{ variant }}</h3>
      <p>Read more about <a href="#cards">our cards</a>.</p>
      <div hnCardActions>
        <button hnButton type="button">Apply</button>
      </div>
    </div>
  }
</div>`,
  }),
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
  render: () => ({
    template: `<div style="padding: 1rem">
  <div hnCard raised style="max-inline-size: 24rem">
    <h3 hnCardHeading>Library card</h3>
    <p>Borrow books, films and tools with one card.</p>
  </div>
</div>`,
  }),
}

/** Long texts wrap, also a single long word. */
export const LongTexts: Story = {
  render: () => ({
    template: `<div hnCard border style="inline-size: 14rem">
  <h3 hnCardHeading>Lebensmittelversicherungsgesellschaft and everything about it</h3>
  <p>Donaudampfschifffahrtsgesellschaftskapitän</p>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector('.hn-card')
    await expect(card?.scrollWidth).toBe(card?.clientWidth)
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar">
  <div hnCard border style="max-inline-size: 24rem">
    <h3 hnCardHeading>بطاقة المكتبة</h3>
    <p>استعر الكتب والأفلام ببطاقة واحدة.</p>
    <div hnCardActions>
      <button hnButton type="button">تقديم طلب</button>
    </div>
  </div>
</div>`,
  }),
}
