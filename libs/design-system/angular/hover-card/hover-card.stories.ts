import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { HnLink } from '@hieno/angular/link'
import { HnHoverCard, HnHoverCardFor } from './hover-card'

const meta: Meta<HnHoverCard> = {
  title: 'Components/Hover Card',
  component: HnHoverCard,
  subcomponents: { HnHoverCardFor },
  // hover-card.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnHoverCard, HnHoverCardFor, HnLink] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnHoverCard>

const card = () => document.querySelector('.hn-hover-card')

/** It opens with the pointer and with the keyboard, and closes with `Escape`. */
export const Default: Story = {
  render: () => ({
    template: `<p style="font-family: var(--hn-body-font-family)">
  Next event: <a hnLink href="#oodi" [hnHoverCardFor]="oodi">Reading group</a>
</p>
<hn-hover-card #oodi><strong>Reading group</strong><p>Every Tuesday at 17 in the main library. Everybody is welcome.</p></hn-hover-card>`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link')
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveStyle({ outlineStyle: 'solid' })
    await waitFor(() => expect(card()).toBeVisible())
    await expect(link).toHaveAccessibleDescription(/Every Tuesday at 17/)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(card()).toBeNull())
    await expect(link).toHaveFocus()

    await userEvent.hover(link)
    await waitFor(() => expect(card()).toBeVisible())
    await userEvent.unhover(link)
    await waitFor(() => expect(card()).toBeNull())
    link.blur()
  },
}

export const Open: Story = {
  render: () => ({
    template: `<p style="block-size: 12rem; font-family: var(--hn-body-font-family)">
  Next event: <a hnLink href="#oodi" [hnHoverCardFor]="oodi">Reading group</a>
</p>
<hn-hover-card #oodi><strong>Reading group</strong><p>Every Tuesday at 17 in the main library. Everybody is welcome.</p></hn-hover-card>`,
  }),
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole('link').focus()
    await waitFor(() => expect(card()).toBeVisible())
  },
}

export const RightToLeft: Story = {
  render: () => ({
    template: `<div dir="rtl" lang="ar" style="block-size: 12rem; font-family: var(--hn-body-font-family)">
  <p><a hnLink href="#oodi" [hnHoverCardFor]="oodi">مجموعة القراءة</a></p>
  <hn-hover-card #oodi><p>كل يوم ثلاثاء في المكتبة.</p></hn-hover-card>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole('link').focus()
    await waitFor(() => expect(card()).toBeVisible())
    await expect(card()).toHaveAttribute('dir', 'rtl')
    await expect(screen.getByText('كل يوم ثلاثاء في المكتبة.')).toBeVisible()
  },
}
