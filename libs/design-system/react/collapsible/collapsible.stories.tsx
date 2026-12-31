import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HnButton } from '@hieno/react/button'
import {
  HnCollapsible,
  HnCollapsibleContent,
  HnCollapsibleTrigger,
} from '@hieno/react/collapsible'

const meta: Meta<typeof HnCollapsible> = {
  title: 'Components/Collapsible',
  component: HnCollapsible,
  subcomponents: { HnCollapsibleTrigger, HnCollapsibleContent },
  // collapsible.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
}

export default meta

type Story = StoryObj<typeof HnCollapsible>

/** The button can be anywhere, and look like anything. */
export const Default: Story = {
  render: () => (
    <HnCollapsible style={{ fontFamily: 'var(--hn-body-font-family)' }}>
      {(open) => (
        <>
          <p>Oulu, Turku and Tampere</p>
          <HnCollapsibleContent>
            <p>Rovaniemi, Kuopio and Vaasa</p>
          </HnCollapsibleContent>
          <HnCollapsibleTrigger
            render={<HnButton type="button" variant="secondary" size="small" />}
          >
            {open ? 'Show fewer' : 'Show more'}
          </HnCollapsibleTrigger>
        </>
      )}
    </HnCollapsible>
  ),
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
  render: () => (
    <HnCollapsible
      defaultOpen
      style={{ fontFamily: 'var(--hn-body-font-family)' }}
    >
      <HnCollapsibleTrigger
        render={<HnButton type="button" variant="secondary" size="small" />}
      >
        Other libraries
      </HnCollapsibleTrigger>
      <HnCollapsibleContent>
        <p>Rovaniemi, Kuopio and Vaasa</p>
      </HnCollapsibleContent>
    </HnCollapsible>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/Rovaniemi/)).toBeVisible()
  },
}
