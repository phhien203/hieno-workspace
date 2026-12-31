import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { HnContainer } from '@hieno/react/container'

const meta: Meta<typeof HnContainer> = {
  title: 'Components/Container',
  component: HnContainer,
  // container.mdx is the documentation page.
  tags: ['!autodocs'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
}

export default meta

type Story = StoryObj<typeof HnContainer>

/** The coloured area is the content. The container itself has no background. */
export const Default: Story = {
  render: () => (
    <HnContainer render={<main />}>
      <p
        style={{
          background: 'var(--hn-color-action-subtle)',
          margin: 0,
          padding: '1rem',
        }}
      >
        Content
      </p>
    </HnContainer>
  ),
  play: async ({ canvasElement }) => {
    const container = canvasElement.querySelector('.hn-container')
    const isWide = matchMedia('(min-width: 768px)').matches
    await expect(container).toHaveStyle({
      maxWidth: isWide ? '1248px' : '1232px',
      paddingLeft: isWide ? '24px' : '16px',
    })
  },
}
