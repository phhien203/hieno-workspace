import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import tokens from '@hieno/tokens/tokens.json'
import { TokenPage } from './token-page'

const meta: Meta<typeof TokenPage> = {
  title: 'Foundations/Tokens',
  component: TokenPage,
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const expected = tokens.filter(({ category }) => category === args.category)

    await expect(expected.length).toBeGreaterThan(0)
    for (const { name, value } of expected) {
      const row = canvas.getByRole('rowheader', { name }).closest('tr')
      await expect(row).toHaveTextContent(value)
    }
  },
}

export default meta

type Story = StoryObj<typeof TokenPage>

export const Colour: Story = {
  args: { heading: 'Colour', category: 'color' },
}

export const Spacing: Story = {
  args: { heading: 'Spacing', category: 'spacing' },
}

export const Typography: Story = {
  args: { heading: 'Typography', category: 'typography' },
}

export const Borders: Story = {
  args: { heading: 'Borders', category: 'border' },
}

export const Shadows: Story = {
  args: { heading: 'Shadows', category: 'shadow' },
}

export const Breakpoints: Story = {
  args: { heading: 'Breakpoints', category: 'breakpoint' },
}
