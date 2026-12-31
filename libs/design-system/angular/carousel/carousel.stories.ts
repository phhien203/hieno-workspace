import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { HnCard } from '@hieno/angular/card'
import { HnCarousel, HnCarouselSlide } from './carousel'

const SLIDES = Array.from({ length: 5 }, (_, index) => `Event ${index + 1}`)

const meta: Meta<HnCarousel> = {
  title: 'Components/Carousel',
  component: HnCarousel,
  subcomponents: { HnCarouselSlide },
  // carousel.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnCard, HnCarousel, HnCarouselSlide] }),
  ],
  parameters: {
    controls: { exclude: ['allTexts', 'selectedChange', 'slides', 'texts'] },
  },
}

export default meta

type Story = StoryObj<HnCarousel>

/** People scroll, swipe or use the buttons. */
export const Default: Story = {
  args: { selected: 0 },
  render: (args) => ({
    props: { ...args, events: SLIDES },
    template: `<hn-carousel aria-label="Events" [(selected)]="selected">
  @for (event of events; track event) {
    <hn-carousel-slide>
      <div hnCard variant="secondary"><h3>{{ event }}</h3><p>At the library, on Monday.</p><a href="#event">Read more about {{ event }}</a></div>
    </hn-carousel-slide>
  }
</hn-carousel>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('region', { name: 'Events' })).toBeVisible()
    const previous = canvas.getByRole('button', { name: 'Previous' })
    const next = canvas.getByRole('button', { name: 'Next' })
    const status = canvas.getByRole('status')
    await expect(previous).toHaveAttribute('aria-disabled', 'true')

    await userEvent.tab()
    await userEvent.tab()
    await expect(next).toHaveStyle({ outlineStyle: 'solid' })
    await expect(next).toHaveFocus()
    for (const position of ['2', '3', '4', '5']) {
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(status).toHaveTextContent(`${position} of 5`))
    }
    // At the end, focus stays on the button.
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await expect(next).toHaveFocus()

    for (const position of ['4', '3', '2', '1']) {
      await userEvent.click(previous)
      await waitFor(() => expect(status).toHaveTextContent(`${position} of 5`))
    }
    previous.blur()
  },
}

/** With a smaller size, people see several slides, and the buttons skip that many. */
export const SeveralSlides: Story = {
  render: () => ({
    props: { events: SLIDES },
    template: `<hn-carousel aria-label="Events" style="--hn-carousel-slide-size: calc((100% - 2rem) / 3)">
  @for (event of events; track event) {
    <hn-carousel-slide>
      <div hnCard variant="secondary"><h3>{{ event }}</h3><p>At the library, on Monday.</p><a href="#event">Read more about {{ event }}</a></div>
    </hn-carousel-slide>
  }
</hn-carousel>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole('status')
    await waitFor(() => expect(status).toHaveTextContent('1 to 3 of 5'))
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(status).toHaveTextContent('3 to 5 of 5'))
    await userEvent.click(canvas.getByRole('button', { name: 'Previous' }))
    await waitFor(() => expect(status).toHaveTextContent('1 to 3 of 5'))
    canvas.getByRole('button', { name: 'Previous' }).blur()
  },
}

/** Another slide can be the first one that people see. */
export const Selected: Story = {
  render: () => ({
    props: { events: SLIDES },
    template: `<hn-carousel aria-label="Events" [selected]="2">
  @for (event of events; track event) {
    <hn-carousel-slide>
      <div hnCard variant="secondary"><h3>{{ event }}</h3><p>At the library, on Monday.</p><a href="#event">Read more about {{ event }}</a></div>
    </hn-carousel-slide>
  }
</hn-carousel>`,
  }),
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await waitFor(() => expect(status).toHaveTextContent('3 of 5'))
  },
}

export const Focus: Story = {
  ...Selected,
  globals: { pseudo: { focusVisible: true } },
}

export const RightToLeft: Story = {
  render: () => ({
    props: {
      events: ['الأولى', 'الثانية', 'الثالثة'],
      texts: {
        next: 'التالي',
        previous: 'السابق',
        position: (first: number, _last: number, count: number) =>
          `${first} من ${count}`,
      },
    },
    template: `<div dir="rtl" lang="ar">
  <hn-carousel aria-label="فعاليات" [texts]="texts">
    @for (event of events; track event) {
      <hn-carousel-slide><div hnCard variant="secondary"><p>{{ event }}</p></div></hn-carousel-slide>
    }
  </hn-carousel>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole('status')
    await userEvent.click(canvas.getByRole('button', { name: 'التالي' }))
    await waitFor(() => expect(status).toHaveTextContent('2 من 3'))
    await userEvent.click(canvas.getByRole('button', { name: 'التالي' }))
    await waitFor(() => expect(status).toHaveTextContent('3 من 3'))
    await userEvent.click(canvas.getByRole('button', { name: 'السابق' }))
    await waitFor(() => expect(status).toHaveTextContent('2 من 3'))
    canvas.getByRole('button', { name: 'السابق' }).blur()
  },
}
