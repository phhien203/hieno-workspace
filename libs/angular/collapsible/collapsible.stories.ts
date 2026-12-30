import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/angular/button'
import { HnCollapsible, HnCollapsibleFor } from './collapsible'

const meta: Meta<HnCollapsible> = {
  title: 'Components/Collapsible',
  component: HnCollapsible,
  subcomponents: { HnCollapsibleFor },
  // collapsible.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [
    moduleMetadata({ imports: [HnButton, HnCollapsible, HnCollapsibleFor] }),
  ],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<HnCollapsible>

/** The button can be anywhere, and look like anything. */
export const Default: Story = {
  render: () => ({
    template: `<div style="font-family: var(--hn-body-font-family)">
  <p>Oulu, Turku and Tampere</p>
  <div hnCollapsible #more="hnCollapsible"><p>Rovaniemi, Kuopio and Vaasa</p></div>
  <button hnButton type="button" variant="secondary" size="small" [hnCollapsibleFor]="more">{{ more.open() ? 'Show fewer' : 'Show more' }}</button>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Show more' })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(canvas.getByText(/Rovaniemi/)).not.toBeVisible()

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button).toHaveStyle({ outlineStyle: 'solid' })
    await userEvent.keyboard('{Enter}')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(button).toHaveTextContent('Show fewer')
    await expect(canvas.getByText(/Rovaniemi/)).toBeVisible()
    await userEvent.keyboard(' ')
    await expect(canvas.getByText(/Rovaniemi/)).not.toBeVisible()
    button.blur()
  },
}

export const Open: Story = {
  render: () => ({
    template: `<div style="font-family: var(--hn-body-font-family)">
  <button hnButton type="button" variant="secondary" size="small" [hnCollapsibleFor]="more">Other libraries</button>
  <div hnCollapsible #more="hnCollapsible" [open]="true"><p>Rovaniemi, Kuopio and Vaasa</p></div>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/Rovaniemi/)).toBeVisible()
  },
}
