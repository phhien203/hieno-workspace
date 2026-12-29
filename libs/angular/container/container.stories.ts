import {
  type Meta,
  type StoryObj,
  moduleMetadata,
} from '@storybook/angular-vite'
import { expect } from 'storybook/test'
import { HnContainer } from './container'

const meta: Meta<HnContainer> = {
  title: 'Components/Container',
  component: HnContainer,
  // container.mdx is the documentation page.
  tags: ['!autodocs'],
  decorators: [moduleMetadata({ imports: [HnContainer] })],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
}

export default meta

type Story = StoryObj<HnContainer>

/** The coloured area is the content. The container itself has no background. */
export const Default: Story = {
  render: () => ({
    template: `<main hnContainer>
  <p style="background: var(--hn-color-action-subtle); margin: 0; padding: 1rem">Content</p>
</main>`,
  }),
  play: async ({ canvasElement }) => {
    const container = canvasElement.querySelector('.hn-container')
    const isWide = matchMedia('(min-width: 768px)').matches
    await expect(container).toHaveStyle({
      maxWidth: isWide ? '1248px' : '1232px',
      paddingLeft: isWide ? '24px' : '16px',
    })
  },
}
